export interface SesionRaw {
  id: number;
  pacienteId: number;
  tratamientoId: number | null;
  servicioId: number;
  estadoId: number;
  fechaRegistro: string;
  fechaAplicacion: string | null;
}
