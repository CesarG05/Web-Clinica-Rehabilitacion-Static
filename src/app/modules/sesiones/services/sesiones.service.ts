import { inject, Injectable } from "@angular/core";
import { Observable, of, combineLatest } from "rxjs";
import { map, take } from "rxjs/operators";
import { SesionesPaginado } from "../models/sesiones-paginado.model";
import { SesionCreate } from "../models/sesion-create.model";
import { SesionUpdate } from "../models/sesion-update.model";
import { SesionRaw } from "../models/sesion-raw.model";
import { EstadoSesion } from "../models/estado-sesion.model";
import { ServicioSesion, Sesion } from "../models/sesion.model";
import { NotaSesion } from "../models/nota-sesion.model";
import { Paciente } from "../../pacientes/models/paciente.model";
import { Tratamiento } from "../../historiales-clinicos/models/tratamiento.model";
import { DataStoreService } from "../../../core/services/data-store.service";

@Injectable({
  providedIn: 'root'
})
export class SesionesService {

  private dataStore = inject(DataStoreService);
  private sesiones$ = this.dataStore.sesiones$;
  private estados$ = this.dataStore.estados$;
  private pacientes$ = this.dataStore.pacientes$;
  private tratamientos$ = this.dataStore.tratamientos$;
  private serviciosSesion$ = this.dataStore.serviciosSesion$;
  private notasSesion$ = this.dataStore.notas$;

  sesionesMapped$ = combineLatest([
    this.sesiones$,
    this.pacientes$,
    this.serviciosSesion$,
    this.estados$,
    this.tratamientos$,
    this.notasSesion$
    ]).pipe(
    map(([raws, pacientes, servicios, estados, tratamientos, notas]) =>
        raws.map(r =>
        this.mapToSesion(r, pacientes, servicios, estados, tratamientos, notas)
        )
    )
  );

  // GET sesiones paginadas con filtro por estado
  getSesionesPaged(
    pageNumber: number,
    pageSize: number,
    estado?: number | null,
    orden?: string | null,
    search?: string | null
    ): Observable<SesionesPaginado> {

    return this.sesionesMapped$.pipe(
        map(sesiones => {

            let resultado = [...sesiones];

            if (estado !== null && estado !== undefined) {
            resultado = resultado.filter(s => s.estado.estadoId === estado);
            }

            if (search) {
            const term = search.toLowerCase();

            resultado = resultado.filter(s =>
                s.paciente.nombrePaciente.toLowerCase().includes(term) ||
                s.servicio.nombreServicio.toLowerCase().includes(term)
            );
            }

            if (orden === 'recientes') {
            resultado.sort((a, b) =>
                new Date(b.fechaRegistro).getTime() -
                new Date(a.fechaRegistro).getTime()
            );
            }

            if (orden === 'antiguos') {
            resultado.sort((a, b) =>
                new Date(a.fechaRegistro).getTime() -
                new Date(b.fechaRegistro).getTime()
            );
            }

            const total = resultado.length;
            const start = (pageNumber - 1) * pageSize;

            return {
            items: resultado.slice(start, start + pageSize),
            totalCount: total,
            pageNumber,
            pageSize,
            totalPages: Math.ceil(total / pageSize),
            hasPreviousPage: pageNumber > 1,
            hasNextPage: start + pageSize < total
            };
        })
    );
  }

  // GET sesión por ID
  getSesionById(id: number): Observable<Sesion | undefined> {
    return this.sesionesMapped$.pipe(
        map(s => s.find(x => x.id === id))
    );
  }

  // POST crear sesión
  crearSesion(data: SesionCreate): Observable<Sesion> {
    const sesiones = this.sesiones$.value;

    const nueva: SesionRaw = {
        id: Math.max(...sesiones.map(x => x.id), 0) + 1,
        pacienteId: data.pacienteId,
        servicioId: data.servicioId,
        tratamientoId: data.tratamientoId,
        estadoId: data.estadoId,
        fechaRegistro: new Date().toISOString().replace('Z',''),
        fechaAplicacion: data.fechaAplicacion
    };

    // actualiza store RAW
    this.sesiones$.next([...sesiones, nueva]);

    // devolver SESION mapeada
    return this.sesionesMapped$.pipe(
        map(s => s.find(x => x.id === nueva.id)!),
        take(1)
    );
  }

  // PUT actualizar sesión
  actualizarSesion(id: number, data: SesionUpdate): Observable<SesionRaw> {

    const sesiones = this.sesiones$.value;
    const index = sesiones.findIndex(s => s.id === id);

    sesiones[index] = {
      ...sesiones[index],
      ...data
    };

    this.sesiones$.next([...sesiones]);

    return of(sesiones[index]);
  }

  // Delete sesión
  eliminarSesion(id: number): Observable<boolean> {

    const filtradas = this.sesiones$.value.filter(s => s.id !== id);

    this.sesiones$.next(filtradas);

    return of(true);
  }

  private mapToSesion(
    raw: SesionRaw,
    pacientes: Paciente[],
    servicios: ServicioSesion[],
    estados: EstadoSesion[],
    tratamientos: Tratamiento[],
    notas: NotaSesion[]
    ): Sesion {

    return {
        id: raw.id,

        paciente: {
        pacienteId: raw.pacienteId,
        nombrePaciente:
            pacientes.find(p => p.id === raw.pacienteId)?.primerNombre || ''
        },

        servicio: {
        servicioId: raw.servicioId,
        nombreServicio:
            servicios.find(s => s.servicioId === raw.servicioId)?.nombreServicio || ''
        },

        estado:
        estados.find(e => e.estadoId === raw.estadoId)!,

        tratamiento: {
        tratamientoId: raw.tratamientoId ?? 0,
        nombreTratamiento:
            tratamientos.find(t => t.tratamientoId === raw.tratamientoId)?.padecimiento|| ''
        },

        fechaRegistro: raw.fechaRegistro,
        fechaAplicacion: raw.fechaAplicacion,

        notas: notas.filter(n => n.sesionId === raw.id)
    };
  }
}
