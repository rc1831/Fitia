import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { RecetaService } from '../../services/receta/receta';
import { InteraccionService } from '../../services/interaccion/interaccion';

@Component({
  selector: 'app-comunidad',
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './comunidad.html',
  styleUrl: './comunidad.css'
})
export class Comunidad implements OnInit {
  nuevoTitulo = '';
  nuevoTexto = '';
  nuevaEtiqueta = '';
  idRecetaSeleccionada: number | null = null;

  recetas: any[] = [];

  publicacionesPorPagina = 3;
  paginaActual = 1;

  publicaciones = [
    {
      usuario: 'Alejandra',
      titulo: 'Mi receta favorita de la semana',
      texto: 'Probé una ensalada proteica con pollo y palta. Fue fácil de preparar, saludable y perfecta para después de entrenar.',
      etiqueta: 'Receta saludable',
      receta: 'Ensalada proteica con pollo'
    },
    {
      usuario: 'Carlos',
      titulo: 'Consejo fitness',
      texto: 'Organizar mis comidas con anticipación me ayudó a comer mejor durante la semana y evitar comida rápida.',
      etiqueta: 'Consejo',
      receta: 'Bowl saludable de quinua'
    },
    {
      usuario: 'Luciana',
      titulo: 'Recomendación',
      texto: 'Me gustó guardar recetas en favoritos porque así tengo opciones rápidas cuando no sé qué cocinar.',
      etiqueta: 'Favoritos',
      receta: 'Tostadas integrales con palta'
    }
  ];

  recetasPopulares = [
    'Ensalada proteica con pollo',
    'Bowl saludable de quinua',
    'Tostadas integrales con palta'
  ];

  constructor(
    private recetaService: RecetaService,
    private interaccionService: InteraccionService
  ) {}

  ngOnInit(): void {
    this.cargarRecetas();
  }

  cargarRecetas(): void {
    this.recetaService.listarRecetas().subscribe({
      next: (data) => {
        this.recetas = data.filter((receta: any) => receta.estado === 1);
      },
      error: (err) => {
        console.error('Error al cargar recetas:', err);
      }
    });
  }

  crearPublicacion(): void {
    if (!this.nuevoTitulo || !this.nuevoTexto || !this.nuevaEtiqueta || !this.idRecetaSeleccionada) {
      return;
    }

    const idUsuario = Number(localStorage.getItem('idUsuario'));

    if (!idUsuario) {
      alert('Debes iniciar sesión para comentar');
      return;
    }

    const recetaSeleccionada = this.recetas.find(
      receta => receta.idReceta === Number(this.idRecetaSeleccionada)
    );

    this.interaccionService.registrarComentario(
      idUsuario,
      Number(this.idRecetaSeleccionada),
      this.nuevoTexto
    ).subscribe({
      next: () => {
        const nombreUsuario = localStorage.getItem('nombreUsuario') || 'Usuario';

        this.publicaciones.unshift({
          usuario: nombreUsuario,
          titulo: this.nuevoTitulo,
          texto: this.nuevoTexto,
          etiqueta: this.nuevaEtiqueta,
          receta: recetaSeleccionada?.titulo || 'Receta'
        });

        this.paginaActual = 1;

        this.nuevoTitulo = '';
        this.nuevoTexto = '';
        this.nuevaEtiqueta = '';
        this.idRecetaSeleccionada = null;
      },
      error: (err) => {
        console.error('Error al registrar comentario:', err);
        alert('No se pudo registrar el comentario');
      }
    });
  }

  get totalPaginas(): number {
    return Math.ceil(this.publicaciones.length / this.publicacionesPorPagina);
  }

  get publicacionesPaginadas() {
    const inicio = (this.paginaActual - 1) * this.publicacionesPorPagina;
    const fin = inicio + this.publicacionesPorPagina;

    return this.publicaciones.slice(inicio, fin);
  }

  paginaAnterior(): void {
    if (this.paginaActual > 1) {
      this.paginaActual--;
    }
  }

  paginaSiguiente(): void {
    if (this.paginaActual < this.totalPaginas) {
      this.paginaActual++;
    }
  }
}