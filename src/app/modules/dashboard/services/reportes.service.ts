import { inject, Injectable } from "@angular/core";
import { map, Observable, of } from "rxjs";
import { DashboardClinica } from "../models/dashboard-clinica.model";
import { ReporteIngresos } from "../models/reporte-ingresos.model";
import { DataStoreService } from "../../../core/services/data-store.service";
import { Servicio } from "../../servicios/models/servicio.model";
import { ServicioMasUsado } from "../models/servicio-mas-usado.model";
import { SesionRaw } from "../../sesiones/models/sesion-raw.model";
import { MetodoPago } from "../models/pago-reporte.model"
import { buildReporteIngresosPdf } from "./reporte-ingresos-pdf";

@Injectable({
    providedIn: 'root'
})
export class ReportesService {
  private dataStore = inject(DataStoreService);
  private pacientes$ = this.dataStore.pacientes$;
  private servicios$ = this.dataStore.servicios$;
  private sesiones$ = this.dataStore.sesiones$;
  private infoClinica$ = this.dataStore.infoClinica$;
  
  private pagos$ = this.dataStore.pagos$;

  getReporteIngresos(fechaInicio: string, fechaFin: string): Observable<ReporteIngresos> {

    const pagos = this.pagos$.value;

    const inicio = new Date(`${fechaInicio}T00:00:00`);
    const fin = new Date(`${fechaFin}T23:59:59`);

    const pagosFiltrados = pagos.filter(pago => {
      const fechaPago = new Date(pago.fechaPago);
      return fechaPago >= inicio && fechaPago <= fin;
    });

    const reporteIngresos: ReporteIngresos = {
      periodo: `${fechaInicio} - ${fechaFin}`,
      fechaInicio,
      fechaFin,

      totalIngresos: pagosFiltrados.reduce((total, pago) => total + pago.totalNeto, 0),
      totalDescuentos: pagosFiltrados.reduce((total, pago) => total + pago.valorDescuento, 0),
      totalPagos: pagosFiltrados.length,

      pagos: pagosFiltrados.map(pago => ({
        pagoId: pago.id,
        fechaPago: pago.fechaPago,
        totalNeto: pago.totalNeto,
        metodoPago: pago.metodoPagoId === 1 ? MetodoPago.Efectivo : MetodoPago.Tarjeta
      }))
    };

    return of(reporteIngresos);
  }

  getReporteIngresosPdf(fechaInicio: string, fechaFin: string): Observable<Blob> {

    return this.getReporteIngresos(fechaInicio, fechaFin).pipe(
      map(reporte => {

        const pagos = this.pagos$.value;
        const infoClinica = this.infoClinica$.value;

        const inicio = new Date(`${fechaInicio}T00:00:00`);
        const fin = new Date(`${fechaFin}T23:59:59`);

        const pagosFiltrados = pagos.filter(p => {
          const fecha = new Date(p.fechaPago);
          return fecha >= inicio && fecha <= fin;
        });

        const grafica = pagosFiltrados.map(p => ({
          fecha: p.fechaPago,
          totalEfectivo: p.metodoPagoId === 1 ? p.totalNeto : 0,
          totalTarjeta: p.metodoPagoId === 2 ? p.totalNeto : 0
        }));

        return buildReporteIngresosPdf(reporte, grafica, infoClinica);
      })
    );
  }

  getDashboard(): Observable<DashboardClinica> {
    const pacientes = this.pacientes$.value;
    const servicios = this.servicios$.value;
    const sesiones = this.sesiones$.value;

    const dashboardClinica: DashboardClinica = {
      pacientesActivos: pacientes.filter(p => p.activo).length,
      pacientesInactivos: pacientes.filter(p => !p.activo).length,
      nuevosPacientesHoy: pacientes.filter(p => { 
        return p.fechaRegistro === new Date().toLocaleDateString('en-CA'); }).length,
      nuevosPacientesMes: pacientes.filter(p => { 
        const hoy = new Date();
        const fechaRegistro = new Date(p.fechaRegistro);
        return fechaRegistro.getMonth() === hoy.getMonth() &&
               fechaRegistro.getFullYear() === hoy.getFullYear();
      }).length,

      serviciosDisponibles: servicios.filter(s => s.disponible).length,
      serviciosNoDisponibles: servicios.filter(s => !s.disponible).length,
      serviciosMasUsadosMes: this.countServices(servicios, sesiones),
      sesionesHoy: sesiones.filter(s => {
        const hoy = new Date();
        const fechaRegistro = new Date(s.fechaRegistro);
        return fechaRegistro.getDay () == hoy.getDay() &&
               fechaRegistro.getMonth() === hoy.getMonth() &&
               fechaRegistro.getFullYear() === hoy.getFullYear();
      }).length,
      sesionesPendientes: sesiones.filter(s => s.estadoId == 1).length,
      sesionesCompletadas: sesiones.filter(s => s.estadoId == 2).length,
      sesionesCanceladas: sesiones.filter(s => s.estadoId == 3).length
    }

    return of(dashboardClinica);
  }

  private countServices (servicios: Servicio[], sesiones: SesionRaw[]): ServicioMasUsado[] {
    const serviciosMasUsados: ServicioMasUsado[] = [];
    const countMap: { [key: number]: number } = {};

    sesiones.forEach(sesion => {
      if (countMap[sesion.servicioId]) {
        countMap[sesion.servicioId]++;
      } else {
        countMap[sesion.servicioId] = 1;
      }
    });

    for (const servicio of servicios) {
      serviciosMasUsados.push({
        servicioId: servicio.id,
        nombre: servicio.nombre,
        total: countMap[servicio.id] || 0
      });
    }

    return serviciosMasUsados.sort((a, b) => b.total - a.total).slice(0, 3);
  }
}