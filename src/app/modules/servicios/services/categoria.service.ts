import { inject, Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { Categoria } from '../models/categoria.model';
import { CategoriaCreate } from '../models/categoria-create.model';
import { Servicio } from '../models/servicio.model';
import { DataStoreService } from '../../../core/services/data-store.service';

@Injectable({
  providedIn: 'root'
})
export class CategoriasService {
  
  private dataStore = inject(DataStoreService);
  private categorias$ = this.dataStore.categorias$;

  // Obtener todas las categorías
  getCategorias(): Observable<Categoria[]> {
    return this.categorias$.asObservable();
  }

  // Crear nueva categoría
  crearCategoria(data: CategoriaCreate): Observable<Categoria> {
    const categorias = this.categorias$.value;

    const nueva: Categoria = {
      ...data,
      id: (categorias.length ? Math.max(...categorias.map(c => c.id ?? 0)) : 0) + 1
    } as Categoria;

    this.categorias$.next([...categorias, nueva]);
    return of(nueva);
  }

  // Editar categoría por ID
  editarCategoria(id: number, categoria: CategoriaCreate): Observable<Categoria> {
    const categoriasActuales = this.categorias$.value;
    const index = categoriasActuales.findIndex(c => c.id === id);

    if (index === -1) {
      throw new Error('Categoría no encontrada');
    }

    const update: Categoria = {  
      ...categoriasActuales[index],
      ...categoria
    };

    const categorias = [...categoriasActuales];
    categorias[index] = update;
    this.categorias$.next(categorias);
    return of(update);
  }

  eliminarCategoria(id: number, servicios: Servicio[]): Observable<boolean> {

    const usada = servicios.some(s => s.categoriaId === id);

    if (usada) return throwError(() => new Error('No se puede eliminar la categoría porque tiene servicios asignados.'));

    this.categorias$.next(this.categorias$.value.filter(c => c.id !== id));

    return of(true);
  }

}
