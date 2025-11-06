import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterModule, Router } from '@angular/router';
import { HttpClientModule } from '@angular/common/http';
import { AuthService } from './services/auth.service';
import { CommonModule } from '@angular/common';

/**
 * Componente principal da aplicação.
 * Gerencia o roteamento, status de autenticação e navegação global.
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterModule, HttpClientModule, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected title = 'frontend';
  authService = inject(AuthService);
  router = inject(Router);

  /**
 * Verifica se o usuário atual tem a função de 'gerente'.
 * @returns Verdadeiro se o usuário for um 'gerente', falso caso contrário.
 */
  isGerente(): boolean {
    return this.authService.isAdministrador();
  }

  /**
 * Verifica se um usuário está logado atualmente.
 * @returns Verdadeiro se um usuário estiver logado, falso caso contrário.
 */
  isLoggedIn(): boolean {
    return this.authService.getRole() !== null;
  }

  /**
 * Desloga o usuário atual e navega para a página de login.
 */
  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
