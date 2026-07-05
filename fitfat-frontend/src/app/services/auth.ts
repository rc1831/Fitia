import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

interface LoginRequest {
  login: string;
  password: string;
}

interface LoginResponse {
  bearer: string;
  token: string;
  idUsuario: number;
  nombre: string;
  loggin: string;
}

interface RegistroRequest {
  nombre: string;
  dni: string;
  email: string;
  loggin: string;
  clave: string;
}

@Injectable({
  providedIn: 'root'
})
export class Auth {
  private apiUrl = 'http://localhost:8091/url/auth';

  constructor(private http: HttpClient) {}

  login(data: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, data);
  }

  registrar(data: RegistroRequest): Observable<any> {
  return this.http.post<any>('http://localhost:8091/api/usuarios', data);
}

  guardarToken(token: string): void {
    localStorage.setItem('token', token);
  }

  obtenerToken(): string | null {
    return localStorage.getItem('token');
  }

  cerrarSesion(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('idUsuario');
    localStorage.removeItem('nombreUsuario');
    localStorage.removeItem('loggin');
  }

  guardarUsuario(resp: LoginResponse): void {
  localStorage.setItem('idUsuario', resp.idUsuario.toString());
  localStorage.setItem('nombreUsuario', resp.nombre);
  localStorage.setItem('loggin', resp.loggin);
  }

  obtenerIdUsuario(): number {
    return Number(localStorage.getItem('idUsuario'));
  }
  
}