import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class LivrosService {
  private apiUrl = `${environment.apiUrl}/livros`; // URL da API

  constructor(private http: HttpClient) { }

  // Busca todos os livros
  getLivros(): Observable<any> {
    return this.http.get(this.apiUrl);
  }

  // Busca livro pelo id
  getLivroPorId(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/${id}`);
  }

  // Adiciona livro
  adicionarLivro(livro: any): Observable<any> {
    return this.http.post(this.apiUrl, livro);
  }

  // Atualiza livro
  atualizarLivro(id: number, livro: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, livro);
  }

  // Remove livro
  excluirLivro(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  // Registra uma venda de livro
  registrarVenda(venda: { livro_id: number, quantidade: number, valor_total: number }): Observable<any> {
    return this.http.post(`${environment.apiUrl}/vendas`, venda);
  }
}
