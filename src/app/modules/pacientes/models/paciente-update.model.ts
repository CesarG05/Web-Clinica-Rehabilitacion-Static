export interface PacienteUpdate {
  primerNombre?: string;
  segundoNombre?: string;
  primerApellido?: string;
  segundoApellido?: string;
  fechaNacimiento?: string;
  sexoId?: number;
  direccion?: string;
  telefono?: string;
  correoElectronico?: string;
  activo?: boolean;
}