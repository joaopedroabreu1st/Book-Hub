import { Component, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { CommonModule } from '@angular/common';

/**
 * Componente para login de usuário.
 * Gerencia a autenticação do usuário e atribuição de função.
 */
@Component({
  selector: 'app-login',
  templateUrl: './login.html',
  styleUrls: ['./login.css'],
  standalone: true,
  imports: [CommonModule, FormsModule]
})
export class LoginComponent {
  // Injected services
  http = inject(HttpClient);
  router = inject(Router);
  authService = inject(AuthService);

  email = '';
  password = '';
  newEmail = '';
  newPassword = '';
  selectedRole: string = 'viewer'; // Default role

  /**
 * Gerencia o processo de login.
 * @param form O formulário de login.
 */
  login(form: NgForm): void {
    if (form.invalid) {
      return;
    }

    const { email, password } = form.value;

    this.http.post('/api/auth/login', { email, password })
      .subscribe({
        next: (res: any) => {
          localStorage.setItem('token', res.token);
          this.authService.setRole(res.role);
          alert('Login bem-sucedido!');
          this.router.navigate(['/livros']);
        },
        error: (err) => {
          console.error('Login error:', err);
          alert('Invalid credentials');
        }
      });
  }

  /**
 * Gerencia o processo de registro.
 * @param form O formulário de registro.
 */
  register(form: NgForm): void {
    if (form.invalid) {
      return;
    }

    const { 'new-email': email, 'new-password': password } = form.value;
    const role = this.selectedRole; // Get the selected role

    // TODO: Ensure backend /api/auth/register endpoint is updated to accept 'role'
    this.http.post('/api/auth/register', { email, password, role }, { responseType: 'text' as 'json' }) // Include role in the payload
      .subscribe({
        next: (res: any) => {
          console.log('Registration successful, attempting auto-login...');
          alert('Usuário criado com sucesso!');
          // Automatically log in the user after successful registration
          this.http.post('/api/auth/login', { email, password })
            .subscribe({
              next: (loginRes: any) => {
                localStorage.setItem('token', loginRes.token);
                this.authService.setRole(loginRes.role);
                this.router.navigate(['/livros']);
              },
              error: (loginErr) => {
                console.error('Login error after registration:', loginErr);
                this.router.navigate(['/login']); // Redireciona para a página de login
              }
            });
        },
        error: (err) => {
          console.error('Erro de registro:', err);
          if (err.status === 409) {
            alert('Usuário já existe. Por favor, use outro e-mail.');
          } else if (err.status === 400) {
            alert('E-mail e senha são obrigatórios.');
          } else {
            alert('Erro ao registrar usuário. Tente novamente.');
          }
        }
      });
  }
}
