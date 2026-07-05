import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { RecetaService } from '../../services/receta/receta';
import { CatalogoService } from '../../services/catalogo/catalogo';

@Component({
  selector: 'app-registrar-receta',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './registrar-receta.html',
  styleUrl: './registrar-receta.css'
})
export class RegistrarReceta implements OnInit {
  categorias: any[] = [];
  paises: any[] = [];
  ingredientesCatalogo: any[] = [];
  imagenUrl = '';

  titulo = '';
  descripcion = '';
  tiempoPreparacion: number | null = null;
  dificultad = '';
  porciones: number | null = null;
  idCategoria: number | null = null;
  idPais: number | null = null;

  idIngredienteSeleccionado: number | null = null;
  cantidad = '';
  unidad = '';

  nuevoIngrediente = '';
  ingredientesAgregados: any[] = [];

  pasoTexto = '';
  pasos: string[] = [];

  mensaje = '';
  error = '';
  guardando = false;

  constructor(
    private recetaService: RecetaService,
    private catalogoService: CatalogoService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.cargarCatalogos();
  }

  async cargarCatalogos(): Promise<void> {
    this.categorias = await firstValueFrom(this.catalogoService.listarCategorias());
    this.paises = await firstValueFrom(this.catalogoService.listarPaises());
    this.ingredientesCatalogo = await firstValueFrom(this.catalogoService.listarIngredientes());
  }

  agregarIngredienteExistente(): void {
    if (!this.idIngredienteSeleccionado || !this.cantidad || !this.unidad) return;

    const ingrediente = this.ingredientesCatalogo.find(
      ing => ing.idIngrediente === Number(this.idIngredienteSeleccionado)
    );

    this.ingredientesAgregados.push({
      idIngrediente: Number(this.idIngredienteSeleccionado),
      nombre: ingrediente?.nombre || ingrediente?.descripcion || 'Ingrediente',
      cantidad: this.cantidad,
      unidad: this.unidad
    });

    this.idIngredienteSeleccionado = null;
    this.cantidad = '';
    this.unidad = '';
  }

  async agregarIngredienteNuevo(): Promise<void> {
    if (!this.nuevoIngrediente || !this.cantidad || !this.unidad) return;

    const nuevo = await firstValueFrom(
      this.catalogoService.registrarIngrediente({
        nombre: this.nuevoIngrediente,
        descripcion: this.nuevoIngrediente
      })
    );

    this.ingredientesAgregados.push({
      idIngrediente: nuevo.idIngrediente,
      nombre: nuevo.nombre || nuevo.descripcion,
      cantidad: this.cantidad,
      unidad: this.unidad
    });

    this.nuevoIngrediente = '';
    this.cantidad = '';
    this.unidad = '';

    this.ingredientesCatalogo = await firstValueFrom(this.catalogoService.listarIngredientes());
  }

  quitarIngrediente(index: number): void {
    this.ingredientesAgregados.splice(index, 1);
  }

  agregarPaso(): void {
    if (!this.pasoTexto.trim()) return;

    this.pasos.push(this.pasoTexto);
    this.pasoTexto = '';
  }

  quitarPaso(index: number): void {
    this.pasos.splice(index, 1);
  }

  async registrarReceta(): Promise<void> {
    this.error = '';
    this.mensaje = '';

    const idUsuario = Number(localStorage.getItem('idUsuario'));

    if (!idUsuario) {
      this.error = 'Debes iniciar sesión para registrar una receta';
      return;
    }

    if (!this.titulo || !this.descripcion || !this.tiempoPreparacion || !this.dificultad || !this.porciones || !this.idCategoria || !this.idPais) {
      this.error = 'Completa todos los datos generales';
      return;
    }

    if (this.ingredientesAgregados.length === 0) {
      this.error = 'Agrega al menos un ingrediente';
      return;
    }

    if (this.pasos.length === 0) {
      this.error = 'Agrega al menos una instrucción';
      return;
    }

    try {
      this.guardando = true;

      const recetaNueva = await firstValueFrom(
        this.recetaService.registrarReceta({
          titulo: this.titulo,
          descripcion: this.descripcion,
          tiempoPreparacion: this.tiempoPreparacion,
          dificultad: this.dificultad,
          porciones: this.porciones,
          imagenUrl: this.imagenUrl,
          estado: 1,
          usuario: {
            idUsuario: idUsuario
          },
          categoria: {
            idCategoria: this.idCategoria
          },
          pais: {
            idPais: this.idPais
          }
        })
      );

      const idReceta = recetaNueva.idReceta;

      for (const ing of this.ingredientesAgregados) {
        await firstValueFrom(
          this.recetaService.agregarIngredienteAReceta(idReceta, {
            idIngrediente: ing.idIngrediente,
            cantidad: ing.cantidad,
            unidad: ing.unidad
          })
        );
      }

      for (let i = 0; i < this.pasos.length; i++) {
        await firstValueFrom(
          this.recetaService.agregarInstruccion(idReceta, {
            numeroPaso: i + 1,
            descripcion: this.pasos[i]
          })
        );
      }

      this.mensaje = 'Receta registrada correctamente';
      this.router.navigate(['/recetas', idReceta]);

    } catch (e) {
      console.error(e);
      this.error = 'No se pudo registrar la receta';
    } finally {
      this.guardando = false;
    }
  }
}