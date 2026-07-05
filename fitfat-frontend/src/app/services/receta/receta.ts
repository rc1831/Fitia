import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Receta } from '../../models/receta.model';

@Injectable({
  providedIn: 'root'
})
export class RecetaService {
  private apiUrl = 'http://localhost:8091/api/recetas';

  constructor(private http: HttpClient) {}

  listarRecetas(): Observable<Receta[]> {
    return this.http.get<Receta[]>(this.apiUrl);
  }

  obtenerRecetaPorId(idReceta: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${idReceta}`);
  }

  obtenerDetalle(idReceta: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${idReceta}/detalle`);
  }

  obtenerInstrucciones(idReceta: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/${idReceta}/instrucciones`);
  }

  registrarReceta(receta: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, receta);
  }

  agregarIngredienteAReceta(idReceta: number, request: any): Observable<any> {
    return this.http.post<any>(
      `${this.apiUrl}/${idReceta}/ingredientes`,
      request
    );
  }

  agregarInstruccion(idReceta: number, instruccion: any): Observable<any> {
    return this.http.post<any>(
      `${this.apiUrl}/${idReceta}/instrucciones`,
      instruccion
    );
  }

  eliminarReceta(idReceta: number): Observable<any> {
  return this.http.delete<any>(`${this.apiUrl}/${idReceta}`);
}

actualizarReceta(idReceta: number, receta: any): Observable<any> {
  return this.http.put<any>(`${this.apiUrl}/${idReceta}`, receta);
}
}