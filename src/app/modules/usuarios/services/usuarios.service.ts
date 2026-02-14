import { Injectable, inject } from '@angular/core';
import { map, Observable, of } from 'rxjs';
import { Usuario } from '../models/usuario.model';
import { UsuarioPaginado } from '../models/usuario-paginado.model';
import { UsuarioCreate } from '../models/usuario-create.model';
import { DataStoreService } from '../../../core/services/data-store.service';

@Injectable({
  providedIn: 'root'
})
export class UsuariosService {
  private dataStore = inject(DataStoreService);
  private usuarios$ = this.dataStore.usuarios$;

  getUsuarios(
    pageNumber: number,
    pageSize: number,
    acceso?: boolean | null,
    orden?: 'recientes' | 'a-z' | 'z-a',
    search?: string | null
  ): Observable<UsuarioPaginado> {

    return this.usuarios$.pipe(
      map(usuarios => {

        let data = [...usuarios];

        if (acceso !== null && acceso !== undefined) {
          data = data.filter(p => p.acceso === acceso);
        }

        if (search) {
          const term = search.toLowerCase();

          data = data.filter(p =>
            `${p.nombreUsuario} ${p.nombre} ${p.primerApellido} ${p.segundoApellido || ''} ${p.correoElectronico || ''} ${p.rol || ''}`
              .toLowerCase()
              .includes(term)
          );
        }

        if (orden === 'recientes') {
          data.sort((a, b) => b.id - a.id);
        } else if (orden === 'a-z') {
          data.sort((a, b) =>
            (a.primerApellido || '').localeCompare(b.primerApellido || '')
          );
        } else if (orden === 'z-a') {
          data.sort((a, b) =>
            (b.primerApellido || '').localeCompare(a.primerApellido || '')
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
        } as UsuarioPaginado;
      })
    );
  }

  // Agregar usuario
  addUsuario(usuario: UsuarioCreate): Observable<Usuario> {
    const usuarios = this.usuarios$.value;

    const nuevo: Usuario = {
      ...usuario,
      id: Math.max(...usuarios.map(u => u.id)) + 1,
      rol: Number(usuario.rolId) === 1 ? 'Administrador' :
           Number(usuario.rolId) === 2 ? 'Fisioterapeuta' :
           'Recepcionista'
    } as Usuario;

    this.usuarios$.next([...usuarios, nuevo]);

    return of(nuevo);

  }

  // Actualizar rol
  updateRol(id: number, nuevoRolId: number): Observable<Usuario> {
    const usuariosActuales = this.usuarios$.value;
    const index = usuariosActuales.findIndex(u => u.id === id);

    if (index === -1) throw new Error('Usuario no encontrado');

    const update = {
      ...usuariosActuales[index], 
      rol: Number(nuevoRolId) === 1 ? 'Administrador' :
           Number(nuevoRolId) === 2 ? 'Fisioterapeuta' :
           'Recepcionista'
    };

    const usuarios = [...usuariosActuales];
    usuarios[index] = update;
    this.usuarios$.next(usuarios);
    return of(update);
  }

  // Actualizar acceso
  updateAcceso(id: number, acceso: boolean): Observable<Usuario> {
    const usuariosActuales = this.usuarios$.value;
    const index = usuariosActuales.findIndex(u => u.id === id); 

    if (index === -1) throw new Error('Usuario no encontrado');

    const update: Usuario = { 
      ...usuariosActuales[index], 
      acceso: acceso
    };

    const usuarios = [...usuariosActuales];
    usuarios[index] = update;
    this.usuarios$.next(usuarios);
    return of(update);
  }

  // Eliminar usuario
  deleteUsuario(id: number): Observable<boolean> {
    const usuarios = this.usuarios$.value.filter(u => u.id !== id);
    this.usuarios$.next(usuarios);
    return of(true);
  }
}
