import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

/**
 * Serviço para gerenciar a autenticação e funções do usuário.
 */
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private role = new BehaviorSubject<string|null>(null);
  public role$ = this.role.asObservable();

  constructor() {
    // Inicializa a função a partir do armazenamento local na criação do serviço
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    if (token && role) {
      this.role.next(role);
    }
  }

  /**
 * Define a função do usuário e a armazena no armazenamento local.
 * @param role A função a ser definida (ex: 'viewer', 'admin').
 */
  setRole(role: string): void {
    this.role.next(role);
    localStorage.setItem('role', role);
  }

  /**
 * Recupera a função atual do usuário.
 * @returns A função do usuário ou null se não estiver definida.
 */
  getRole(): string | null {
    return this.role.getValue();
  }

  /**
 * Verifica se o usuário atual tem a função de 'admin'.
 * @returns Verdadeiro se o usuário for um 'admin', falso caso contrário.
 */
  isAdministrador(): boolean {
    return this.getRole() === 'admin';
  }

  /**
 * Verifica se o usuário atual tem a função de 'viewer'.
 * @returns Verdadeiro se o usuário for um 'viewer', falso caso contrário.
 */
  isVisualizador(): boolean {
    return this.getRole() === 'viewer';
  }

  /**
 * Desloga o usuário removendo o token e a função do armazenamento local.
 */
  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    this.role.next(null);
  }
}
