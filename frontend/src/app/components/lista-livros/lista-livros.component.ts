import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { LivrosService } from '../../services/livros';
import { AuthService } from '../../services/auth.service';

/**
 * Interface para um objeto Livro.
 * TODO: Mover para um arquivo de interfaces compartilhado.
 */
interface Livro {
  id?: number;
  titulo: string;
  autor: string;
  preco: number;
  estoque: number;
  ano?: number;
  genero?: string;
  descricao?: string;
}

/**
 * Componente para listar e gerenciar livros.
 */
@Component({
  selector: 'app-lista-livros',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './lista-livros.component.html',
  styleUrl: './lista-livros.component.css'
})
export class ListaLivrosComponent implements OnInit {
  // Serviços injetados
  private livrosService = inject(LivrosService);
  public authService = inject(AuthService);
  private router = inject(Router);

  livros: Livro[] = []; // Lista de livros
  carregando: boolean = true;
  filtroPesquisa: string = '';
  livroSelecionado: Livro | null = null;

  // --- VENDA EM LINHA ---
  vendaLivroId: number | null = null;
  quantidadeVenda: number = 1;
  mensagemVenda: string = '';
  tipoMensagemVenda: 'success' | 'danger' | '' = '';
  processandoVenda: boolean = false;

  ngOnInit(): void {
    this.carregarLivros();
  }

  /**
 * Carrega todos os livros do serviço.
 */
  carregarLivros(): void {
    this.carregando = true;
    this.livrosService.getLivros().subscribe({
      next: (data: Livro[]) => {
        this.livros = data;
        this.carregando = false;
      },
      error: (error: any) => {
        console.error('Erro ao carregar livros:', error);
        this.livros = []; // Garante que a lista esteja vazia em caso de erro
        this.carregando = false;
        alert('Erro ao carregar livros. Tente novamente mais tarde.');
      }
    });
  }

  /**
 * Exclui um livro pelo seu ID.
 * @param id O ID do livro a ser excluído.
 */
  excluirLivro(id: number | undefined): void {
    if (!id) {
      alert('ID do livro não encontrado');
      return;
    }
    
    if (confirm('Tem certeza que deseja excluir este livro?')) {
      this.livrosService.excluirLivro(id).subscribe({
        next: () => {
          this.carregarLivros(); // Recarrega a lista após a exclusão
          alert('Livro excluído com sucesso!');
        },
        error: (error: any) => {
          console.error('Erro ao excluir livro:', error);
          alert('Erro ao excluir livro. Tente novamente.');
        }
      });
    }
  }

  /**
 * Navega para a página de edição de um livro específico.
 * @param livro O livro a ser editado.
 */
  editarLivro(livro: Livro): void {
    this.router.navigate(['/editar', livro.id]);
  }

  /**
 * Recarrega a lista de livros.
 */
  recarregarLivros(): void {
    this.carregarLivros();
  }

  /**
 * Função TrackBy para ngFor para melhorar o desempenho.
 * @param index O índice do item.
 * @param livro O objeto livro.
 * @returns O ID do livro.
 */
  trackByLivro(index: number, livro: Livro): number | undefined {
    return livro.id;
  }

  /**
 * Limpa o filtro de pesquisa.
 */
  limparPesquisa(): void {
    this.filtroPesquisa = '';
  }

  /**
 * Calcula o número de autores únicos.
 * @returns A contagem de autores únicos.
 */
  getAutoresUnicos(): number {
    const autores = this.livros.map(livro => livro.autor);
    return new Set(autores).size;
  }

  /**
 * Calcula o número de gêneros únicos.
 * @returns A contagem de gêneros únicos.
 */
  getGenerosUnicos(): number {
    const generos = this.livros
      .map(livro => livro.genero)
      .filter(genero => genero && genero.trim() !== '');
    return new Set(generos).size;
  }

  /**
 * Calcula o estoque total de todos os livros.
 * @returns A contagem total do estoque.
 */
  getEstoqueTotal(): number {
    return this.livros.reduce((acc, l) => acc + (l.estoque || 0), 0);
  }

  /**
 * Filtra a lista de livros com base no termo de pesquisa.
 * @returns A lista filtrada de livros.
 */
  get livrosFiltrados(): Livro[] {
    if (!this.filtroPesquisa.trim()) return this.livros;
    const termo = this.filtroPesquisa.trim().toLowerCase();
    return this.livros.filter(livro =>
      livro.titulo.toLowerCase().includes(termo) ||
      livro.autor.toLowerCase().includes(termo) ||
      (livro.genero && livro.genero.toLowerCase().includes(termo))
    );
  }

  /**
 * Abre o formulário de venda em linha para um livro específico.
 * @param livro O livro para o qual abrir o formulário de venda.
 */
  abrirVenda(livro: Livro) {
    this.vendaLivroId = livro.id ?? null;
    this.quantidadeVenda = 1;
    this.mensagemVenda = '';
    this.tipoMensagemVenda = '';
  }

  /**
 * Cancela o formulário de venda em linha.
 */
  cancelarVenda() {
    this.vendaLivroId = null;
    this.mensagemVenda = '';
    this.tipoMensagemVenda = '';
  }

  /**
 * Confirma e registra uma venda para um livro.
 * @param livro O livro que está sendo vendido.
 */
  confirmarVenda(livro: Livro) {
    if (!this.quantidadeVenda || this.quantidadeVenda < 1) {
      this.mensagemVenda = 'Digite uma quantidade válida.';
      this.tipoMensagemVenda = 'danger';
      return;
    }
    if (this.quantidadeVenda > (livro.estoque || 0)) {
      this.mensagemVenda = 'A quantidade excede o estoque disponível.';
      this.tipoMensagemVenda = 'danger';
      return;
    }
    if (livro.id == null) {
      this.mensagemVenda = 'Livro inválido.';
      this.tipoMensagemVenda = 'danger';
      return;
    }
    this.processandoVenda = true;
    const venda = {
      livro_id: livro.id,
      quantidade: this.quantidadeVenda,
      valor_total: (livro.preco || 0) * this.quantidadeVenda
    };
    this.livrosService.registrarVenda(venda).subscribe({
      next: () => {
        this.mensagemVenda = 'Venda registrada com sucesso!';
        this.tipoMensagemVenda = 'success';
        this.processandoVenda = false;
        this.carregarLivros();
        setTimeout(() => {
          this.cancelarVenda();
        }, 2000);
      },
      error: (error) => {
        console.error('Erro ao registrar venda:', error);
        this.mensagemVenda = error?.error?.error || 'Erro ao registrar venda.';
        this.tipoMensagemVenda = 'danger';
        this.processandoVenda = false;
      }
    });
  }
}
 