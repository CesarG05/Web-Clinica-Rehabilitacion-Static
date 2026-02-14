import { Injectable, inject} from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Paciente} from '../models/paciente.model';
import { PacientePaginado} from '../models/paciente-paginado.model';
import { PacienteCreate } from '../models/paciente-create.model';
import { PacienteUpdate } from '../models/paciente-update.model';
import { environment } from '../../../../environments/environment';
import { of, BehaviorSubject } from 'rxjs';
import { map } from 'rxjs/operators';
import { DataStoreService } from '../../../core/services/data-store.service';

@Injectable({
  providedIn: 'root'
})
export class PacienteService {
  private dataStore = inject(DataStoreService);
  private pacientes$ = this.dataStore.pacientes$;

  getAllPacientes(): Observable<Paciente[]> {
    return this.pacientes$.asObservable();
  }

  getPacienteById(id: number): Observable<Paciente> {
    return this.pacientes$.pipe(
      map(p => p.find(x => x.id === id)!)
    );
  }

  createPaciente(paciente: PacienteCreate): Observable<Paciente> {
    const pacientes = this.pacientes$.value;

    const nuevo: Paciente = {
      ...paciente,
      id: Math.max(...pacientes.map(p => p.id)) + 1,
      activo: true,
      fechaRegistro: new Date().toLocaleDateString('en-CA'),
      sexo: Number(paciente.sexoId) === 1 ? 'Masculino' : 'Femenino'
    } as Paciente;

    this.pacientes$.next([...pacientes, nuevo]);

    return of(nuevo);
  }
  
  updatePaciente(id: number, paciente: Partial<PacienteUpdate>): Observable<Paciente> {
    const pacientesActuales = this.pacientes$.value;
    const index = pacientesActuales.findIndex(p => p.id === id);

    if (index === -1) {
      throw new Error('Paciente no encontrado');
    }

    const update = {
      ...pacientesActuales[index],
      ...paciente
    };

    const copia = [...pacientesActuales];
    copia[index] = update;

    this.pacientes$.next(copia);

    return of(update);
  }

  deletePaciente(id: number): Observable<boolean> {
    const pacientes = this.pacientes$.value.filter(p => p.id !== id);
    this.pacientes$.next(pacientes);
    return of(true);
  }

  getPacientesPaged(
    pageNumber: number,
    pageSize: number,
    activo?: boolean | null,
    orden?: string | null,
    search?: string | null
  ): Observable<PacientePaginado> {

    return this.pacientes$.pipe(
      map(pacientes => {

        let data = [...pacientes];

        if (activo !== null && activo !== undefined) {
          data = data.filter(p => p.activo === activo);
        }

        if (search) {
          const term = search.toLowerCase();

          data = data.filter(p =>
            `${p.primerNombre} ${p.primerApellido}`
              .toLowerCase()
              .includes(term)
          );
        }

        if (orden === 'recientes') {
          data.sort((a, b) =>
            new Date(b.fechaRegistro).getTime() -
            new Date(a.fechaRegistro).getTime()
          );
        }

        if (orden === 'a-z') {
          data.sort((a, b) =>
            a.primerApellido.localeCompare(b.primerApellido)
          );
        }

        if (orden === 'z-a') {
          data.sort((a, b) =>
            b.primerApellido.localeCompare(a.primerApellido)
          );
        }

        const totalCount = data.length;

        const start = (pageNumber - 1) * pageSize;
        const items = data.slice(start, start + pageSize);

        const totalPages = Math.ceil(totalCount / pageSize);

        return {
          items,
          totalCount,
          pageNumber,
          pageSize,
          totalPages,
          hasPreviousPage: pageNumber > 1,
          hasNextPage: pageNumber < totalPages
        } as PacientePaginado;
      })
    );
  }
}
