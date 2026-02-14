import jsPDF from 'jspdf';
import { Pago } from '../models/pago.model';
import { InfoClinica } from '../../home/models/info-clinica.model';

export function buildTicketPagoPdf( 
  pago: Pago,
  clinica: InfoClinica
): Blob {

  const doc = new jsPDF({
    unit: 'mm',
    format: [80, 200]
  });

  doc.setFont('courier');
  doc.setFontSize(9);

  let y = 5;

  const center = (text: string) => {
    doc.text(text, 40, y, { align: 'center' });
    y += 4;
  };

  // Clinica
  if (clinica.nombreClinica) {
    doc.setFontSize(11);
    center(clinica.nombreClinica.toUpperCase());
    doc.setFontSize(9);
  }

  if (clinica.rfc) center(`RFC: ${clinica.rfc}`);
  if (clinica.direccion) center(clinica.direccion);
  if (clinica.telefono) center(`Tel: ${clinica.telefono}`);

  doc.line(5, y, 75, y);
  y += 4;

  center('TICKET DE PAGO');

  doc.line(5, y, 75, y);
  y += 4;

  // Datos
  doc.text(`Código comprobante: ${pago.codComprobante}`, 5, y); y += 4;
  doc.text(`Fecha: ${pago.fechaPago}`, 5, y); y += 4;
  doc.text(`Método: ${pago.metodoPago.metodo}`, 5, y); y += 4;
  doc.text(`Atendió: ${pago.usuarioNombre}`, 5, y); y += 4;

  doc.line(5, y, 75, y);
  y += 4;

  center('Detalles del pago');

  // Servicios
    pago.detalles.forEach(d => {

    const descripcion = `${d.servicioNombre} x${d.cantidad}`;
    const total = `$${(d.cantidad * d.montoUnidad).toFixed(2)}`;

    doc.text(descripcion, 5, y, {
        maxWidth: 50
    });

    const lineas = doc.getTextDimensions(descripcion, { maxWidth: 50 }).h / 4;

    doc.text(total, 75, y, { align: 'right' });

    y += Math.max(lineas * 4, 4);
    });

    doc.line(5, y, 75, y);
    y += 4;

  // Totales

  doc.text('SUBTOTAL', 5, y);
  doc.text(`$${pago.totalBruto.toFixed(2)}`, 75, y, { align: 'right' });
  y += 4;

  doc.text('DESCUENTO', 5, y);
  doc.text(`$${(pago.valorDescuento ?? 0).toFixed(2)}`, 75, y, { align: 'right' });
  y += 4;

  doc.setFontSize(10);
  doc.text('TOTAL', 5, y);
  doc.text(`$${pago.totalNeto.toFixed(2)}`, 75, y, { align: 'right' });
  y += 6;

  doc.setFontSize(8);
  center('Gracias por su preferencia');
  center('Sistema para clinica HealSof+');

  const bytes = doc.output('arraybuffer');

  return new Blob([bytes], { type: 'application/pdf' });
}
