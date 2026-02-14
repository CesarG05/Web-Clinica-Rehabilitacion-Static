export interface ServicioUpdate {
  nombre: string;
  descripcion: string;
  costo: number;
  duracionEstimada: string;
  disponible: boolean;
  categoriaId: number | null;
}