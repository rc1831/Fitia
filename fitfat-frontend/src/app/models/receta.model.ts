export interface Receta {
  idReceta: number;
  titulo: string;
  descripcion: string;
  tiempoPreparacion: number;
  dificultad: string;
  porciones: number;
  estado: number;
  imagenUrl: string;
}