import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { ReporteIngresos } from '../models/reporte-ingresos.model';
import { map } from 'rxjs';
import { InfoClinica } from '../../home/models/info-clinica.model';

export interface IngresoDiarioGrafica {
  fecha: string;
  totalEfectivo: number;
  totalTarjeta: number;
}

export function buildReporteIngresosPdf(
  reporte: ReporteIngresos,
  grafica: IngresoDiarioGrafica[],
  clinica: InfoClinica
): Blob {

  const doc = new jsPDF();

  let y = 15;

  doc.setFontSize(16);
  doc.text(clinica.nombreClinica, 105, y, { align: 'center' });

  y += 8;
  doc.setFontSize(14);
  doc.text('REPORTE DE INGRESOS', 105, y, { align: 'center' });

  y += 10;
  doc.setFontSize(10);
  doc.text(`Periodo: ${reporte.periodo}`, 15, y);
  y += 5;
  doc.text(`Desde: ${reporte.fechaInicio}`, 15, y);
  y += 5;
  doc.text(`Hasta: ${reporte.fechaFin}`, 15, y);

  // ===== GRAFICA =====

  y += 10;
  doc.text('Ingresos por día', 15, y);

  y += 5;

  const alturaMax = 40;
  const maxValor = Math.max(...grafica.flatMap(x => [x.totalEfectivo, x.totalTarjeta]));

  let x = 15;

  grafica.forEach(d => {

    const hEf = (d.totalEfectivo / maxValor) * alturaMax;
    const hTar = (d.totalTarjeta / maxValor) * alturaMax;

    doc.setFillColor(0, 180, 0);
    doc.rect(x, y + alturaMax - hEf, 6, hEf, 'F');

    doc.setFillColor(0, 0, 200);
    doc.rect(x + 7, y + alturaMax - hTar, 6, hTar, 'F');

    doc.setFontSize(7);
    doc.text(d.fecha.substring(5), x, y + alturaMax + 4);

    x += 16;
  });

  y += alturaMax + 10;

  autoTable(doc, {
    startY: y,
    head: [['Fecha', 'Método', 'Total']],
    body: reporte.pagos.map(p => [
      p.fechaPago.substring(0, 10),
      p.metodoPago,
      `$${p.totalNeto.toFixed(2)}`
    ])
  });

  const pdfBytes = doc.output('arraybuffer');

  return new Blob([pdfBytes], { type: 'application/pdf' });
}
