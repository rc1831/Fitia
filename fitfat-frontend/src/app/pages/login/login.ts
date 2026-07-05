import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Auth } from '../../services/auth';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  imports: [RouterLink, FormsModule, CommonModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  login = '';
  password = '';
  mensaje = '';

  constructor(
    private auth: Auth,
    private router: Router
  ) {}

  iniciarSesion() {
    const data = {
      login: this.login,
      password: this.password
    };

    this.auth.login(data).subscribe({
      next: (resp) => {
        this.auth.guardarToken(resp.token);
        this.auth.guardarUsuario(resp);
        this.router.navigate(['/recetas']);
      },
      error: () => {
        this.mensaje = 'Usuario o contraseña incorrectos';
      }
    });
  }
}