import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CatalogoService {
  private apiUrl = 'http://localhost:8091/api/catalogos';

  constructor(private http: HttpClient) {}

  listarIngredientes(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/ingredientes`);
  }

    listarCategorias(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/categorias`);
  }

  listarPaises(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/paises`);
  }

  registrarIngrediente(ingrediente: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/ingredientes`, ingrediente);
  }
}