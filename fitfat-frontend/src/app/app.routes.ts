import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Comunidad } from './pages/comunidad/comunidad';
import { Recetas } from './pages/recetas/recetas';
import { Precios } from './pages/precios/precios';
import { Login } from './pages/login/login';
import { Registro } from './pages/registro/registro';
import { Favoritos } from './pages/favoritos/favoritos';
import { RecetaDetalle } from './pages/receta-detalle/receta-detalle';
import { RegistrarReceta } from './pages/registrar-receta/registrar-receta';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'comunidad', component: Comunidad },

  { path: 'recetas', component: Recetas },
  { path: 'registrar-receta', component: RegistrarReceta },
  { path: 'recetas/:id', component: RecetaDetalle },

  { path: 'favoritos', component: Favoritos },
  { path: 'precios', component: Precios },
  { path: 'login', component: Login },
  { path: 'registro', component: Registro },

  { path: '**', redirectTo: '' }
];