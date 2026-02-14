import { inject, Injectable } from "@angular/core";
import { combineLatest, forkJoin, map, Observable, of } from "rxjs";
import { HistorialClinico } from "../models/historial-clinico.model";
import { SesionTratamiento } from "../models/sesion-tratamiento.model";
import { DataStoreService } from "../../../core/services/data-store.service";
import { buildHistorialClinicoPdf } from "./historial-clinico-pdf";
import { TratamientoService } from "./tratamiento.service";
import { TratamientoDetalle } from "../models/tratamiento-detalle.model";

@Injectable({
  providedIn: 'root'
})
export class HistorialClinicoService {

  private tratamientoService = inject(TratamientoService);

  private dataStore = inject(DataStoreService);
  private tratamientos$ = this.dataStore.tratamientos$;
  private pacientes$ = this.dataStore.pacientes$;
  private sesiones$ = this.dataStore.sesiones$;
  private estados$ = this.dataStore.estados$;
  private serviciosSesion$ = this.dataStore.serviciosSesion$;

  // Obtener historial clínico completo de un paciente
  getHistorialClinico(pacienteId: number): Observable<HistorialClinico> {
    return combineLatest([
      this.pacientes$,
      this.tratamientos$,
      this.sesiones$,
      this.serviciosSesion$,
      this.estados$
    ]).pipe(
        map(([pacientes, tratamientosAll, sesiones, servicios, estados]) => {

        const paciente = pacientes.find(p => p.id === pacienteId)!;

        const tratamientos = tratamientosAll.filter(t => t.pacienteId === pacienteId);

        const sesionesUnicas = sesiones
            .filter(s => s.tratamientoId === null && s.pacienteId === pacienteId)
            .map(s => {
              const servicio = servicios.find(x => x.servicioId === s.servicioId)!;
              const estado = estados.find(x => x.estadoId === s.estadoId)!;

              return {
                  id: s.id,
                  pacienteId: s.pacienteId,
                  tratamientoId: s.tratamientoId,
                  servicio,
                  estado,
                  fechaRegistro: s.fechaRegistro,
                  fechaAplicacion: s.fechaAplicacion
              } as SesionTratamiento;
            });

        return {
            paciente,
            tratamientos,
            sesionesUnicas
        };
      })
    );
  }

  getHistorialClinicoPdf(pacienteId: number): Observable<Blob> {

    const paciente = this.pacientes$.value.find(p => p.id === pacienteId)!;
    const tratamientosDetalle = this.getTratamientosDetalle(pacienteId);

    return this.getHistorialClinico(pacienteId).pipe(

      map(historial => {
        return buildHistorialClinicoPdf(paciente, tratamientosDetalle, historial.sesionesUnicas);
      })

    );
  }

  private getTratamientosDetalle(pacienteId: number): TratamientoDetalle[] {

    const tratamientos = this.tratamientos$.value
      .filter(t => t.pacienteId === pacienteId);

    return tratamientos.map(t =>
      this.tratamientoService.getTratamientoDetalleSync(t.tratamientoId)
    );
  }

}