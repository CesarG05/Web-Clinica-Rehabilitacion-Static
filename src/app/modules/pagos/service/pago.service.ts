import { inject, Injectable } from "@angular/core";
import { Observable, of } from "rxjs";
import { PagoCreate } from "../models/pago-create.model";
import { Pago } from "../models/pago.model";
import { DataStoreService } from "../../../core/services/data-store.service";
import { PagoRaw } from "../models/pago-raw.model";
import { DetallePagoRaw } from "../models/detalle-pago-raw.model";
import { DetallePago } from "../models/detalles-pago.model";
import { buildTicketPagoPdf } from "./ticket-pago-pdf";

@Injectable({
  providedIn: 'root'
})
export class PagoService {
  private dataStore = inject(DataStoreService);
  private pagos$ = this.dataStore.pagos$;
  private detallesPago$ = this.dataStore.detallesPago$;
  private metodosPago$ = this.dataStore.metodosPago$;
  private usuarios$ = this.dataStore.usuarios$;
  private servicios$ = this.dataStore.servicios$;
  private infoClinica$ = this.dataStore.infoClinica$;

  // POST crear pago
  createPago(data: PagoCreate): Observable<Pago> {

    const pagos = this.pagos$.value;
    var detallesPago = this.detallesPago$.value;

    const nuevoPago: PagoRaw = {
      id: Math.max(...pagos.map(p => p.id), 0) + 1,
      codComprobante: this.generarCodigo(),
      fechaPago: data.fechaPago,
      metodoPagoId: data.metodoPagoId,
      totalBruto: data.totalBruto,
      valorDescuento: data.valorDescuento,
      totalNeto: data.totalNeto,
      usuarioId: data.usuarioId
    }

    this.pagos$.next([...pagos, nuevoPago]);

    const nuevosDetalles: DetallePagoRaw[] = [];

    for (const detalle of data.detalles) {
      const nuevoDetalle: DetallePagoRaw = {
        id: Math.max(...detallesPago.map(p => p.id), 0) + 1,
        pagoId: nuevoPago.id,
        servicioId: detalle.servicioId,
        cantidad: detalle.cantidad,
        montoUnidad: detalle.montoUnidad
      }
      this.detallesPago$.next([...detallesPago, nuevoDetalle]);
      detallesPago = this.detallesPago$.value;
      nuevosDetalles.push(nuevoDetalle);
    }

    const pago: Pago = {
      id: nuevoPago.id,
      codComprobante: nuevoPago.codComprobante,
      fechaPago: nuevoPago.fechaPago,
      totalBruto: nuevoPago.totalBruto,
      valorDescuento: nuevoPago.valorDescuento,
      totalNeto: nuevoPago.totalNeto,
      metodoPago: this.metodosPago$.value.find(m => m.id === nuevoPago.metodoPagoId)!,
      usuarioId: data.usuarioId,
      usuarioNombre: this.usuarios$.value.find(u => u.id === nuevoPago.usuarioId)?.nombreUsuario ?? '',
      detalles: nuevosDetalles.map((d) => ({
        id: d.id,
        servicioId: d.servicioId,
        servicioNombre: this.servicios$.value.find(s => s.id === d.servicioId)?.nombre ?? '',
        cantidad: d.cantidad,
        montoUnidad: d.montoUnidad
      }))
    };

    return of(pago);
  }

  getTicketPago(pagoId: number): Observable<Blob> {

    const pago = this.pagos$.value.find(p => p.id === pagoId)!;

    const detalles = this.detallesPago$.value.filter(d => d.pagoId === pagoId);

    const pagoCompleto: Pago = {
      ...pago,
      metodoPago: this.metodosPago$.value.find(m => m.id === pago.metodoPagoId)!,
      usuarioNombre: this.usuarios$.value.find(u => u.id === pago.usuarioId)?.nombreUsuario ?? '',
      detalles: detalles.map(d => ({
        id: d.id,
        servicioId: d.servicioId,
        servicioNombre: this.servicios$.value.find(s => s.id === d.servicioId)?.nombre ?? '',
        cantidad: d.cantidad,
        montoUnidad: d.montoUnidad
      }))
    };

    const blob = buildTicketPagoPdf(pagoCompleto, this.infoClinica$.value);

    return of(blob);
  }

  private generarCodigo(): string {
    return Math.random().toString().slice(2, 12);
  }
}
