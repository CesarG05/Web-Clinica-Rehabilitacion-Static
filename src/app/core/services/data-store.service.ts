import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { BehaviorSubject, map } from "rxjs";
import { Paciente } from "../../modules/pacientes/models/paciente.model";
import { Tratamiento } from "../../modules/historiales-clinicos/models/tratamiento.model";
import { SesionRaw } from "../../modules/sesiones/models/sesion-raw.model";
import { Servicio } from "../../modules/servicios/models/servicio.model";
import { EstadoSesion } from "../../modules/sesiones/models/estado-sesion.model";
import { NotaSesion } from "../../modules/sesiones/models/nota-sesion.model";
import { environment } from "../../../environments/environment";
import { InfoClinica } from "../../modules/home/models/info-clinica.model";
import { Categoria } from "../../modules/servicios/models/categoria.model";
import { ServicioSesion } from "../../modules/sesiones/models/sesion.model";
import { DocumentoTratamiento } from "../../modules/historiales-clinicos/models/documento-tratamiento.model";
import { Usuario } from "../../modules/usuarios/models/usuario.model";
import { MetodoPago } from "../../modules/pagos/models/metodo-pago.model";
import { DetallePagoRaw } from "../../modules/pagos/models/detalle-pago-raw.model";
import { PagoRaw } from "../../modules/pagos/models/pago-raw.model";

@Injectable({ providedIn: 'root' })
export class DataStoreService {

  private http = inject(HttpClient);

  public pacientes$ = new BehaviorSubject<Paciente[]>([]);
  public servicios$ = new BehaviorSubject<Servicio[]>([]);
  public serviciosSesion$ = new BehaviorSubject<ServicioSesion[]>([]);
  public categorias$ = new BehaviorSubject<Categoria[]>([]);
  public sesiones$ = new BehaviorSubject<SesionRaw[]>([]);
  public estados$ = new BehaviorSubject<EstadoSesion[]>([]);
  public notas$ = new BehaviorSubject<NotaSesion[]>([]);
  public tratamientos$ = new BehaviorSubject<Tratamiento[]>([]);
  public documentos$ = new BehaviorSubject<DocumentoTratamiento[]>([]);
  public pagos$ = new BehaviorSubject<PagoRaw[]>([]);
  public detallesPago$ = new BehaviorSubject<DetallePagoRaw[]>([]); 
  public metodosPago$ = new BehaviorSubject<MetodoPago[]>([]);
  public usuarios$ = new BehaviorSubject<Usuario[]>([]);
  public infoClinica$ = new BehaviorSubject<InfoClinica>({} as InfoClinica);

  private dataUrl = environment.data;
  
  constructor() {

    this.http.get<Paciente[]>(this.dataUrl + '/pacientes.json')
      .subscribe(x => this.pacientes$.next(x));

    this.http.get<Categoria[]>(this.dataUrl + '/categorias.json')
      .subscribe(x => this.categorias$.next(x));

    this.http.get<Servicio[]>(this.dataUrl + '/servicios.json')
      .subscribe(x => this.servicios$.next(x));

    this.servicios$.subscribe(servicios => {
      this.serviciosSesion$.next( servicios.map(s => ({servicioId: s.id, nombreServicio: s.nombre}) as ServicioSesion));});

    this.http.get<SesionRaw[]>(this.dataUrl + '/sesiones.json')
      .subscribe(x => this.sesiones$.next(x));

    this.http.get<EstadoSesion[]>(this.dataUrl + '/estados-sesion.json')
      .subscribe(x => this.estados$.next(x));

    this.http.get<NotaSesion[]>(this.dataUrl + '/notas-sesion.json')
      .subscribe(x => this.notas$.next(x));

    this.http.get<Tratamiento[]>(this.dataUrl + '/tratamientos.json')
      .subscribe(x => this.tratamientos$.next(x));
    
    this.http.get<DocumentoTratamiento[]>(this.dataUrl + '/documentos-tratamiento.json')
      .subscribe(x => this.documentos$.next(x));

    this.http.get<PagoRaw[]>(this.dataUrl + '/pagos.json')
      .subscribe(x => this.pagos$.next(x));

    this.http.get<DetallePagoRaw[]>(this.dataUrl + '/detalles-pago.json')
      .subscribe(x => this.detallesPago$.next(x));

    this.http.get<MetodoPago[]>(this.dataUrl + '/metodos-pago.json')
      .subscribe(x => this.metodosPago$.next(x));

    this.http.get<Usuario[]>(this.dataUrl + '/usuarios.json')
      .subscribe(x => this.usuarios$.next(x));

    this.http.get<InfoClinica>(this.dataUrl + '/info-clinica.json')
      .subscribe(x => this.infoClinica$.next(x));
  }
}
