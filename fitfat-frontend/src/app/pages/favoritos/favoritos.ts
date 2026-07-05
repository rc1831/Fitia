import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { InteraccionService } from '../../services/interaccion/interaccion';

@Component({
  selector: 'app-favoritos',
  imports: [CommonModule, RouterLink],
  templateUrl: './favoritos.html',
  styleUrl: './favoritos.css'
})
export class Favoritos implements OnInit {
  favoritos: any[] = [];
  cargando = true;
  error = '';

  constructor(
    private interaccionService: InteraccionService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargarFavoritos();
  }

  cargarFavoritos(): void {
    const idUsuario = Number(localStorage.getItem('idUsuario'));

    if (!idUsuario) {
      this.error = 'Debes iniciar sesión para ver tus favoritos';
      this.cargando = false;
      return;
    }

    this.interaccionService.listarFavoritos(idUsuario).subscribe({
      next: (data) => {
        console.log('Favoritos recibidos:', data);

        this.favoritos = data.map((item: any) => {
          return item.receta ?? item;
        });

        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al cargar favoritos:', err);
        this.error = 'No se pudieron cargar tus favoritos';
        this.cargando = false;
        this.cdr.detectChanges();
      }
    });
  }
}