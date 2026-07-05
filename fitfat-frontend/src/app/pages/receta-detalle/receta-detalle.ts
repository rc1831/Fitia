import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';

import { RecetaService } from '../../services/receta/receta';
import { CatalogoService } from '../../services/catalogo/catalogo';
import { InteraccionService } from '../../services/interaccion/interaccion';

@Component({
  selector: 'app-receta-detalle',
  imports: [CommonModule, RouterLink],
  templateUrl: './receta-detalle.html',
  styleUrl: './receta-detalle.css'
})
export class RecetaDetalle implements OnInit {
  receta: any = null;
  ingredientes: any[] = [];
  instrucciones: any[] = [];

  idReceta = 0;
  idUsuario = 0;

  puntuacionSeleccionada = 0;
  promedioValoracion = 0;
  cantidadValoraciones = 0;
  estrellas = [1, 2, 3, 4, 5];

  esFavorito = false;
  cargando = true;
  error = '';
  mensajeFavorito = '';
  procesandoFavorito = false;

    constructor(
      private route: ActivatedRoute,
      private router: Router,
      private recetaService: RecetaService,
      private catalogoService: CatalogoService,
      private interaccionService: InteraccionService,
      private cdr: ChangeDetectorRef
    ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.idReceta = id;
    this.idUsuario = Number(localStorage.getItem('idUsuario'));

    forkJoin({
      receta: this.recetaService.obtenerRecetaPorId(id),
      detalle: this.recetaService.obtenerDetalle(id),
      instrucciones: this.recetaService.obtenerInstrucciones(id),
      ingredientesCatalogo: this.catalogoService.listarIngredientes(),
      favoritos: this.idUsuario
        ? this.interaccionService.listarFavoritos(this.idUsuario)
        : of([])
    }).subscribe({
      next: ({ receta, detalle, instrucciones, ingredientesCatalogo, favoritos }) => {
        const recetaDetalle = detalle.receta ?? detalle ?? {};

        this.receta = {
          ...receta,
          tiempoPreparacion: recetaDetalle.tiempoPreparacion ?? receta.tiempoPreparacion,
          dificultad: recetaDetalle.dificultad ?? receta.dificultad,
          porciones: recetaDetalle.porciones ?? receta.porciones,
          categoria: recetaDetalle.categoria ?? receta.categoria,
          pais: recetaDetalle.pais ?? receta.pais
        };

        const ingredientesDetalle =
          detalle.ingredientes ??
          detalle.recetaHasIngredientes ??
          detalle.detallesIngredientes ??
          [];

        this.ingredientes = ingredientesDetalle.map((item: any) => {
          const idIngrediente =
            typeof item === 'number'
              ? item
              : item.idIngrediente ?? item.ingrediente?.idIngrediente;

          return ingredientesCatalogo.find(
            ing => ing.idIngrediente === idIngrediente
          ) ?? item;
        });

        this.instrucciones = instrucciones.sort(
          (a, b) => (a.numeroPaso || 0) - (b.numeroPaso || 0)
        );

        this.esFavorito = favoritos.some((item: any) => {
          const recetaFav = item.receta ?? item;
          return recetaFav.idReceta === this.idReceta;
        });

        this.cargarValoraciones();

        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error detalle receta:', err);
        this.error = 'No se pudo cargar el detalle de la receta';
        this.cargando = false;
        this.cdr.detectChanges();
      }
    });
  }

agregarAFavoritos(): void {
  if (!this.idUsuario) {
    this.mostrarMensaje('Debes iniciar sesión para guardar favoritos');
    return;
  }

  this.procesandoFavorito = true;

  this.interaccionService.agregarFavorito(this.idUsuario, this.idReceta).subscribe({
    next: () => {
      this.esFavorito = true;
      this.procesandoFavorito = false;
      this.mostrarMensaje('Receta guardada en favoritos');
      this.cdr.detectChanges();
    },
    error: () => {
      this.procesandoFavorito = false;
      this.mostrarMensaje('No se pudo guardar la receta');
      this.cdr.detectChanges();
    }
  });
}

eliminarDeFavoritos(): void {
  this.procesandoFavorito = true;

  this.interaccionService.eliminarFavorito(this.idUsuario, this.idReceta).subscribe({
    next: () => {
      this.esFavorito = false;
      this.procesandoFavorito = false;
      this.mostrarMensaje('Receta eliminada de favoritos');
      this.cdr.detectChanges();
    },
    error: () => {
      this.procesandoFavorito = false;
      this.mostrarMensaje('No se pudo eliminar la receta');
      this.cdr.detectChanges();
    }
  });
}

mostrarMensaje(mensaje: string): void {
  this.mensajeFavorito = mensaje;
  this.cdr.detectChanges();

  setTimeout(() => {
    this.mensajeFavorito = '';
    this.cdr.detectChanges();
  }, 1500);
}

eliminarReceta(): void {
  const confirmar = confirm('¿Seguro que deseas eliminar esta receta?');

  if (!confirmar) {
    return;
  }

  const recetaActualizada = {
    ...this.receta,
    estado: 0
  };

  this.recetaService.actualizarReceta(this.idReceta, recetaActualizada).subscribe({
    next: () => {
      alert('Receta eliminada correctamente');
      this.router.navigate(['/recetas']);
    },
    error: (err) => {
      console.error('Error al eliminar receta:', err);
      alert('No se pudo eliminar la receta');
    }
  });
}

cargarValoraciones(): void {
  this.interaccionService.listarValoracionesPorReceta(this.idReceta).subscribe({
    next: (data) => {
      console.log('Valoraciones recibidas:', data);

      if (!data || data.length === 0) {
        this.cantidadValoraciones = 0;
        this.promedioValoracion = 0;
        this.cdr.detectChanges();
        return;
      }

      const valores = data
        .map((item: any) => Number(item.puntuacion ?? item.puntaje ?? item.valoracion ?? 0))
        .filter((valor: number) => !isNaN(valor) && valor > 0);

      this.cantidadValoraciones = valores.length;

      if (valores.length > 0) {
        const suma = valores.reduce((total, valor) => total + valor, 0);
        this.promedioValoracion = suma / valores.length;
      } else {
        this.promedioValoracion = 0;
      }

      this.cdr.detectChanges();
    },
    error: (err) => {
      console.error('Error al cargar valoraciones:', err);
      this.cantidadValoraciones = 0;
      this.promedioValoracion = 0;
      this.cdr.detectChanges();
    }
  });
}

registrarValoracion(puntuacion: number): void {
  if (!this.idUsuario) {
    this.mostrarMensaje('Debes iniciar sesión para valorar la receta');
    return;
  }

  this.interaccionService.registrarValoracion(
    this.idUsuario,
    this.idReceta,
    puntuacion
  ).subscribe({
    next: () => {
      this.puntuacionSeleccionada = puntuacion;
      this.mostrarMensaje('Valoración registrada correctamente');
      this.cargarValoraciones();
      this.cdr.detectChanges();
    },
    error: (err) => {
      console.error('Error al registrar valoración:', err);
      this.mostrarMensaje('No se pudo registrar la valoración');
    }
  });
}


}