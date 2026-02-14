import { Observable, of, throwError } from "rxjs";
import { InfoUserResponse, LoginResponse } from "../models/login-response.model";
import { LoginRequest } from "../models/login-request.model";
import { inject, Injectable } from "@angular/core";
import { DataStoreService } from "../../../core/services/data-store.service";

@Injectable({ providedIn: 'root' })
export class AuthService {

  private dataStore = inject(DataStoreService);

  login(credentials: LoginRequest): Observable<LoginResponse> {

    const usuarios = this.dataStore.usuarios$.value;

    const user = usuarios.find(u =>
      (u.nombreUsuario === credentials.usuario ||
       u.correoElectronico === credentials.usuario) &&
      u.password === credentials.password
    );

    if (!user) {
      return throwError(() => new Error('Credenciales incorrectas. Intenta nuevamente.'));
    }

    // token fake
    const fakeToken = crypto.randomUUID();

    const response: LoginResponse = {
      token: fakeToken,
      id: user.id!,
      nombreUsuario: user.nombreUsuario,
      nombre: user.nombre,
      primerApellido: user.primerApellido,
      rol: user.rol,
      correoElectronico: user.correoElectronico
    };

    localStorage.setItem('token', fakeToken);
    localStorage.setItem('user', JSON.stringify(response));

    return of(response);
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getUser(): InfoUserResponse | null {
    const data = localStorage.getItem('user');
    return data ? JSON.parse(data) : null;
  }
}
