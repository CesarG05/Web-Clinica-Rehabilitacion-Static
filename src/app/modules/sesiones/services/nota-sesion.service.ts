import { inject, Injectable } from "@angular/core";
import { Observable, of } from "rxjs";
import { map } from "rxjs/operators";
import { NotaSesionCreate } from "../models/nota-sesion-create.model";
import { NotaSesion } from "../models/nota-sesion.model";
import { DataStoreService } from "../../../core/services/data-store.service";

@Injectable({
  providedIn: 'root'
})
export class NotaSesionService {

  private dataStore = inject(DataStoreService);
  private notas$ = this.dataStore.notas$;

  // GET notas por sesión
  getNotasSesion(sesionId: number): Observable<NotaSesion[]> {
    return this.notas$.pipe(
      map(notas => notas.filter(n => n.sesionId === sesionId))
    );
  }

  // POST crear nota
  createNotaSesion(data: NotaSesionCreate): Observable<NotaSesion> {
    const notas = this.notas$.value;

    const nueva: NotaSesion = {
      ...data,
      id: Math.max(...notas.map(n => n.id), 0) + 1
    };

    this.notas$.next([...notas, nueva]);

    return of(nueva);
  }

  // DELETE eliminar nota
  deleteNotaSesion(id: number): Observable<boolean> {
    const filtradas = this.notas$.value.filter(n => n.id !== id);
    this.notas$.next(filtradas);
    return of(true);
  }
}
