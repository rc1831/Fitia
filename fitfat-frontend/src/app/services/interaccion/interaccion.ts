import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class InteraccionService {
  private apiUrl = 'http://localhost:8091/api/interacciones';

  constructor(private http: HttpClient) {}

  agregarFavorito(idUsuario: number, idReceta: number): Observable<any> {
    return this.http.post<any>(
      `${this.apiUrl}/usuarios/${idUsuario}/recetas/${idReceta}/favoritos`,
      {}
    );
  }

  eliminarFavorito(idUsuario: number, idReceta: number): Observable<any> {
    return this.http.delete<any>(
      `${this.apiUrl}/usuarios/${idUsuario}/recetas/${idReceta}/favoritos`
    );
  }

  listarFavoritos(idUsuario: number): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.apiUrl}/usuarios/${idUsuario}/favoritos`
    );
  }

  registrarValoracion(idUsuario: number, idReceta: number, puntuacion: number): Observable<any> {
  return this.http.post<any>(
    `${this.apiUrl}/usuarios/${idUsuario}/recetas/${idReceta}/valoraciones`,
    {
      puntuacion: puntuacion
    }
  );
}

listarValoracionesPorReceta(idReceta: number): Observable<any[]> {
  return this.http.get<any[]>(
    `${this.apiUrl}/recetas/${idReceta}/valoraciones`
  );
}

registrarComentario(idUsuario: number, idReceta: number, comentario: string): Observable<any> {
  return this.http.post<any>(
    `${this.apiUrl}/usuarios/${idUsuario}/recetas/${idReceta}/comentarios`,
    {
      comentario: comentario
    }
  );
}

listarComentariosPorReceta(idReceta: number): Observable<any[]> {
  return this.http.get<any[]>(
    `${this.apiUrl}/recetas/${idReceta}/comentarios`
  );
}
}