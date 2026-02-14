import { Injectable, inject } from '@angular/core';
import { map, Observable, of } from 'rxjs';
import { Servicio } from '../models/servicio.model';
import { ServicioGrupo } from '../models/servicio-grupo.model';
import { ServicioCreate } from '../models/servicio-create.model';
import { ServicioUpdate } from '../models/servicio-update.model';
import { DataStoreService } from '../../../core/services/data-store.service';

@Injectable({
  providedIn: 'root'
})
export class ServicioService {

  private dataStore = inject(DataStoreService);
  private servicios$ = this.dataStore.servicios$;
  private categorias$ = this.dataStore.categorias$;

  // Obtener servicios agrupados por categoría
  getServicios(disponible?: boolean | null, search?: string | null): Observable<ServicioGrupo[]> {

    return this.servicios$.pipe(
      map(servicios => {

        let data = [...servicios];

        if (disponible !== null && disponible !== undefined) {
          data = data.filter(s => s.disponible === disponible);
        }

        if (search) {
          const term = search.toLowerCase();

          data = data.filter(s =>
            `${s.nombre} ${s.descripcion}`
              .toLowerCase()
              .includes(term)
          );
        }

        const grupos: ServicioGrupo[] = [];

        data.forEach(s => {

          const categoria = s.categoriaNombre || 'Sin categoría';

          let grupo = grupos.find(g => g.categoria === categoria);

          if (!grupo) {
            grupo = {
              categoria,
              servicios: []
            };
            grupos.push(grupo);
          }

          grupo.servicios.push(s);
        });

        return grupos;
      })
    );
  }

  // Obtener servicio por ID
  getServicioById(id: number): Observable<Servicio> {
    return this.servicios$.pipe(
      map(s => s.find(x => x.id === id)!)
    );
  }

  // Agregar nuevo servicio
  createServicio(servicio: ServicioCreate): Observable<Servicio> {
    const servicios = this.servicios$.value;

    const categorias = this.categorias$.value;
    const nombreCategoria = categorias.find(c => c.id === servicio.categoriaId)?.nombre || null;
  
    const nuevo: Servicio = {
      ...servicio,
      id: (servicios.length
        ? Math.max(...servicios.map(s => s.id ?? 0))
        : 0) + 1,
      fechaRegistro: new Date().toLocaleDateString('en-CA'),
      categoriaNombre: nombreCategoria
    } as Servicio;

    this.servicios$.next([...servicios, nuevo]);

    return of(nuevo);
  }

  // Actualizar servicio
  updateServicio(id: number, servicio: ServicioUpdate): Observable<Servicio> {

    const actuales = this.servicios$.value;
    const index = actuales.findIndex(s => s.id === id);
    if (index === -1) throw new Error('Servicio no encontrado');

    const categorias = this.categorias$.value;
    const nombreCategoria = categorias.find(c => c.id === servicio.categoriaId)?.nombre || null;

    const update = {
      ...actuales[index],
      ...servicio,
      categoriaNombre: nombreCategoria
    };

    const copia = [...actuales];
    copia[index] = update;

    this.servicios$.next(copia);

    return of(update);
  }

  // Eliminar servicio
  deleteServicio(id: number): Observable<boolean> {

    const servicios = this.servicios$.value.filter(s => s.id !== id);

    this.servicios$.next(servicios);

    return of(true);
  }
}
