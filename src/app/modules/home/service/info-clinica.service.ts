import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "../../../../environments/environment";
import { BehaviorSubject, Observable, of } from "rxjs";
import { InfoClinica } from "../models/info-clinica.model";
import { InfoClinicaUpdate } from "../models/info-clinica-update.model";
import { DataStoreService } from "../../../core/services/data-store.service";

@Injectable({
  providedIn: 'root'
})
export class InfoClinicaService {
  private dataStore = inject(DataStoreService);
  private infoClinica$ = this.dataStore.infoClinica$;

  getInfoClinica(): Observable<InfoClinica> {
    return this.infoClinica$.asObservable();
  }

  updateInfoClinica(data: InfoClinicaUpdate): Observable<InfoClinica> {

    const actual = this.infoClinica$.value;

    let logoUrl = actual.logoUrl;

    if (data.logo) {
      logoUrl = URL.createObjectURL(data.logo);
    }

    const update: InfoClinica = {
      ...actual,
      ...data,
      logoUrl,
      ultimaActualizacion: new Date().toISOString()
    };

    this.infoClinica$.next(update);

    return of(update);
  }
}
