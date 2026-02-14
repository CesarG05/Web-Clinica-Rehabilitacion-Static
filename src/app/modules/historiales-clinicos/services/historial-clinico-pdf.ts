import jsPDF from 'jspdf';
import { Paciente } from '../../pacientes/models/paciente.model';
import { TratamientoDetalle } from '../models/tratamiento-detalle.model';
import { SesionTratamiento } from '../models/sesion-tratamiento.model';

export function buildHistorialClinicoPdf(
    paciente: Paciente,
    tratamientos: TratamientoDetalle[],
    sesionesUnicas: SesionTratamiento[]
): Blob {

  const doc = new jsPDF();
  let y = 15;

  const teal: [number, number, number] = [0, 128, 128];


  // Header

  doc.setFontSize(18);
  doc.text('HealSof+', 15, y);

  doc.setFontSize(20);
  doc.text('Historial Clínico', 150, y, { align: 'right' });

  y += 8;

  doc.setDrawColor(...teal);
  doc.line(15, y, 195, y);
  y += 10;

  // Card paciente

  doc.setFontSize(14);
  doc.text('Información del Paciente', 15, y);
  y += 6;

  doc.setFontSize(10);

  const p = paciente;

  doc.text(`No. Paciente: ${p.id}`, 15, y); y += 5;
  doc.text(`Nombre: ${p.primerNombre} ${p.segundoNombre ?? ''} ${p.primerApellido} ${p.segundoApellido ?? ''}`, 15, y); y += 5;
  doc.text(`Estado: ${p.activo ? 'Activo' : 'Inactivo'}`, 15, y); y += 5;
  doc.text(`Nacimiento: ${p.fechaNacimiento}`, 15, y); y += 5;
  doc.text(`Sexo: ${p.sexo}`, 15, y); y += 5;
  doc.text(`Registro: ${p.fechaRegistro}`, 15, y); y += 5;

  y += 5;

  doc.text('Información de Contacto', 15, y);
  y += 5;

  doc.text(`Teléfono: ${p.telefono}`, 15, y); y += 5;
  doc.text(`Correo: ${p.correoElectronico}`, 15, y); y += 5;
  doc.text(`Dirección: ${p.direccion}`, 15, y); y += 10;

  // Tratamientos

    doc.setFontSize(16);
  doc.text('Tratamientos Registrados', 15, y);
  y += 8;

  if (tratamientos?.length) {

    tratamientos.forEach(t => {

      doc.setFontSize(13);
      doc.text(t.padecimiento, 18, y);
      y += 5;

      doc.setFontSize(10);
      doc.text(`Tratamiento: ${t.tratamiento}`, 18, y); y += 4;
      doc.text(`Inicio: ${t.fechaInicioTratamiento}`, 18, y); y += 4;
      doc.text(`Fin: ${t.fechaFinTratamiento ?? 'En progreso'}`, 18, y); y += 4;

      if (t.documentos?.length) {
        doc.text('Documentos:', 18, y); y += 4;

        t.documentos.forEach(d => {
          doc.text(`• ${d.nombreDocumento}`, 22, y);
          y += 4;
        });
      }

      doc.text('Sesiones:', 18, y); y += 4;

      if (t.sesiones?.length) {

        t.sesiones.forEach(s => {

          const fecha = s.fechaAplicacion ?? 'Sin aplicar';

          doc.text(
            `• ${fecha} — ${s.servicio.nombreServicio} (${s.estado.estado})`,
            22,
            y,
            { maxWidth: 160 }
          );

          y += 5;
        });

      } else {
        doc.text('• No hay sesiones registradas.', 22, y);
        y += 5;
      }

      y += 6;
    });

  } else {
    doc.text('No hay tratamientos registrados.', 15, y);
    y += 5;
  }

  // Sesiones unicas

  doc.setFontSize(16);
  doc.text('Sesiones No Asociadas a Tratamiento', 15, y);
  y += 6;

  if (sesionesUnicas?.length) {

    sesionesUnicas.forEach(s => {

      const fecha = s.fechaAplicacion ?? 'Sin aplicar';

      doc.text(`• ${fecha} — ${s.servicio.nombreServicio}`, 18, y, {
        maxWidth: 170
      });

      y += 5;
    });

  } else {
    doc.text('No hay sesiones registradas.', 18, y);
  }

  // Footer 

  doc.setFontSize(9);
  doc.text(
    `Reporte generado el ${new Date().toLocaleDateString()}`,
    105,
    290,
    { align: 'center' }
  );

  const bytes = doc.output('arraybuffer');

  return new Blob([bytes], { type: 'application/pdf' });
}
