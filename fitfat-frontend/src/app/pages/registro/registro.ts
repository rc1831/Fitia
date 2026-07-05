import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-registro',
  imports: [FormsModule, RouterLink, CommonModule],
  templateUrl: './registro.html',
  styleUrl: './registro.css'
})
export class Registro {
  nombre = '';
  dni = '';
  email = '';
  loggin = '';
  clave = '';
  confirmarClave = '';
  mensaje = '';

  constructor(
    private auth: Auth,
    private router: Router
  ) {}

  registrarUsuario() {
    if (this.clave !== this.confirmarClave) {
      this.mensaje = 'Las contraseñas no coinciden';
      return;
    }

    const usuario = {
      nombre: this.nombre,
      dni: this.dni,
      email: this.email,
      loggin: this.loggin,
      clave: this.clave
    };

    this.auth.registrar(usuario).subscribe({
      next: () => {
        alert('Usuario registrado correctamente');
        this.router.navigate(['/login']);
      },
      error: () => {
        this.mensaje = 'No se pudo registrar el usuario';
      }
    });
  }
}