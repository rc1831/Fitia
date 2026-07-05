import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { RecetaService } from '../../services/receta/receta';
import { Receta } from '../../models/receta.model';

@Component({
  selector: 'app-recetas',
  imports: [CommonModule, RouterLink],
  templateUrl: './recetas.html',
  styleUrl: './recetas.css'
})
export class Recetas implements OnInit {
  recetas: Receta[] = [];
  cargando = true;
  error = '';

  constructor(
    private recetaService: RecetaService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargarRecetas();
  }

  cargarRecetas(): void {
    this.cargando = true;
    this.error = '';

    this.recetaService.listarRecetas().subscribe({
      next: (data) => {
        console.log('Recetas recibidas:', data);

        this.recetas = data.filter(receta => receta.estado === 1);
        this.cargando = false;

        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al cargar recetas:', error);

        this.error = 'No se pudieron cargar las recetas';
        this.cargando = false;

        this.cdr.detectChanges();
      }
    });
  }

  eliminarReceta(idReceta: number): void {
  const confirmar = confirm('¿Seguro que deseas eliminar esta receta? Esta acción no se puede deshacer.');

  if (!confirmar) {
    return;
  }

  this.recetaService.eliminarReceta(idReceta).subscribe({
    next: () => {
      this.recetas = this.recetas.filter(receta => receta.idReceta !== idReceta);
      this.cdr.detectChanges();
    },
    error: (error) => {
      console.error('Error al eliminar receta:', error);
      alert('No se pudo eliminar la receta');
    }
  });
  }
}