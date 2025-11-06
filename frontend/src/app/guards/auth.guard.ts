import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * Guarda de autenticação para proteger rotas com base nas funções do usuário.
 * Permite acesso apenas a usuários com a função 'gerente'.
 */
export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAdministrador()) {
    return true; // Permite acesso para admin
  } else {
    // Redireciona para a página de login se não for um 'admin'
    router.navigate(['/login']);
    return false;
  }
};
