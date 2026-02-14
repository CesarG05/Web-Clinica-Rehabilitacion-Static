import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "../../../../environments/environment";
import { BehaviorSubject, combineLatest, filter, map, Observable, of } from "rxjs";
import { TratamientoDetalle } from "../models/tratamiento-detalle.model";
import { Tratamiento } from "../models/tratamiento.model";
import { TratamientoCreate } from "../models/tratamiento-create.model";
import { TratamientoUpdate } from "../models/tratamiento-update.model";
import { DocumentoTratamiento } from "../models/documento-tratamiento.model";
import { SesionTratamiento } from "../models/sesion-tratamiento.model";
import { DocumentoTratamientoCreate } from "../models/documento-tratamiento-create.model";
import { PacienteService } from "../../pacientes/services/paciente.service";
import { ServicioService } from "../../servicios/services/servicio.service";
import { SesionesService } from "../../sesiones/services/sesiones.service";
import { DataStoreService } from "../../../core/services/data-store.service";

@Injectable({
  providedIn: 'root'
})
export class TratamientoService {

  private dataStore = inject(DataStoreService);
  private tratamientos$ = this.dataStore.tratamientos$;
  private documentos$ = this.dataStore.documentos$;
  private pacientes$ = this.dataStore.pacientes$;
  private sesiones$ = this.dataStore.sesiones$;
  private estados$ = this.dataStore.estados$;
  private serviciosSesion$ = this.dataStore.serviciosSesion$;

  // GET tratamientos por paciente
  getTratamientosPaciente(pacienteId: number): Observable<Tratamiento[]> {
    return of(
      this.tratamientos$.value.filter(t => t.pacienteId === pacienteId)
    );
  }

  // GET detalles tratamiento
  getTratamientoDetalle(tratamientoId: number): Observable<TratamientoDetalle> {
    return combineLatest([
      this.tratamientos$,
      this.pacientes$,
      this.documentos$,
      this.sesiones$,
      this.serviciosSesion$,
      this.estados$
    ]).pipe(
      filter(([tratamientos, pacientes, , , servicios, estados]) =>
        tratamientos.length > 0 &&
        pacientes.length > 0 &&
        servicios.length > 0 &&
        estados.length > 0
      ),

      map(([tratamientos, pacientes, documentos, sesionesRaw, servicios, estados]) => {

        const tratamiento = tratamientos.find(t => t.tratamientoId === tratamientoId);

        if (!tratamiento) throw 'Tratamiento no encontrado';

        const paciente = pacientes.find(p => p.id === tratamiento.pacienteId)!;

        const docs = documentos.filter(d => d.tratamientoId === tratamientoId);

        const sesiones = sesionesRaw
          .filter(s => s.tratamientoId === tratamientoId)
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
          tratamientoId: tratamiento.tratamientoId,
          paciente,
          padecimiento: tratamiento.padecimiento,
          tratamiento: tratamiento.tratamiento,
          fechaInicioTratamiento: tratamiento.fechaInicioTratamiento,
          fechaFinTratamiento: tratamiento.fechaFinTratamiento,
          observaciones: tratamiento.observaciones,
          documentos: docs,
          sesiones
        };
      })
    );
  }

  // POST nuevo tratamiento
  createTratamiento(data: TratamientoCreate): Observable<Tratamiento> {

    const tratamientos = this.tratamientos$.value;

    const nuevo: Tratamiento = {
      tratamientoId: Math.max(...tratamientos.map(x => x.tratamientoId), 0) + 1,
      pacienteId: data.pacienteId,
      padecimiento: data.padecimiento,
      tratamiento: data.tratamiento,
      fechaInicioTratamiento: data.fechaInicioTratamiento,
      fechaFinTratamiento: data.fechaFinTratamiento ?? null,
      observaciones: data.observaciones
    };

    tratamientos.push(nuevo);
    this.tratamientos$.next([...tratamientos]);

    return of(nuevo);
  }

  // PUT tratamiento
  updateTratamiento(id: number, data: TratamientoUpdate): Observable<Tratamiento> {

    const tratamientos = this.tratamientos$.value;

    const index = tratamientos.findIndex(t => t.tratamientoId === id);

    tratamientos[index] = {
      ...tratamientos[index],
      ...data
    };

    this.tratamientos$.next([...tratamientos]);

    return of(tratamientos[index]);
  }

  // DELETE tratamiento
  deleteTratamiento(id: number): Observable<boolean> {

    const filtrados = this.tratamientos$.value.filter(t => t.tratamientoId !== id);

    this.tratamientos$.next(filtrados);

    return of(true);
  }
  
  // POST documento tratamiento
  uploadDocumento(documento: DocumentoTratamientoCreate): Observable<DocumentoTratamiento> {
    const documentos = this.documentos$.value;

    const nuevo: DocumentoTratamiento = {
      ...documento,
      id: Math.max(...documentos.map(x => x.id), 0) + 1,
      nombreDocumento: documento.archivo.name,
      rutaDocumento: URL.createObjectURL(documento.archivo),
      fechaSubida: new Date().toLocaleDateString('en-CA')
    };

    this.documentos$.next([...documentos, nuevo]);

    return of(nuevo);
  }

  // DELETE documento tratamiento
  deleteDocumento(id: number): Observable<boolean> {
  const filtrados = this.documentos$.value.filter(d => d.id !== id);
    this.documentos$.next(filtrados);
    return of(true);
  }

  getTratamientoDetalleSync(tratamientoId: number): TratamientoDetalle {
    const tratamientos = this.tratamientos$.value;
    const pacientes = this.pacientes$.value;
    const documentos = this.documentos$.value;
    const sesionesRaw = this.sesiones$.value;
    const servicios = this.serviciosSesion$.value;
    const estados = this.estados$.value;

    const tratamiento = tratamientos.find(t => t.tratamientoId === tratamientoId);

    if (!tratamiento) throw 'Tratamiento no encontrado';

    const paciente = pacientes.find(p => p.id === tratamiento.pacienteId)!;

    const docs = documentos.filter(d => d.tratamientoId === tratamientoId);

    const sesiones = sesionesRaw
      .filter(s => s.tratamientoId === tratamientoId)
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
      tratamientoId: tratamiento.tratamientoId,
      paciente,
      padecimiento: tratamiento.padecimiento,
      tratamiento: tratamiento.tratamiento,
      fechaInicioTratamiento: tratamiento.fechaInicioTratamiento,
      fechaFinTratamiento: tratamiento.fechaFinTratamiento,
      observaciones: tratamiento.observaciones,
      documentos: docs,
      sesiones
    };
  }

}
