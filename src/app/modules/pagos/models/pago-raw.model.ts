export interface PagoRaw {
  id: number;
  codComprobante: string;
  fechaPago: string;
  metodoPagoId: number;
  totalBruto: number;
  valorDescuento: number;
  totalNeto: number;
  usuarioId: number;
}
