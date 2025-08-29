import { LivrosService } from '../../services/livros';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';

// Tipo do livro
interface Livro {
  id?: number;
  titulo: string;
  autor: string;
  preco: number;
  estoque: number;
  ano?: number;
  genero?: string;
  descricao?: string;
  // Adicione outros campos conforme necessário
}

@Component({
  selector: 'app-lista-livros',
  templateUrl: './lista-livros.component.html',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule]
})
export class ListaLivrosComponent implements OnInit {
  livros: Livro[] = []; // Lista de livros
  carregando: boolean = true;
  filtroPesquisa: string = '';
  livroSelecionado: Livro | null = null;
  mostrarModalDetalhes: boolean = false;
  mostrarModalVisualizacao: boolean = false;

  // --- VENDA INLINE ---
  vendaLivroId: number | null = null;
  quantidadeVenda: number = 1;
  mensagemVenda: string = '';
  tipoMensagemVenda: 'success' | 'danger' | '' = '';
  processandoVenda: boolean = false;

  constructor(private livrosService: LivrosService) { }

  ngOnInit(): void {
    this.carregarLivros();
  }

  carregarLivros(): void {
    this.carregando = true;
    this.livrosService.getLivros().subscribe({
      next: (data: Livro[]) => {
        this.livros = data;
        this.carregando = false;
      },
      error: (err: any) => {
        this.livros = []; // Garante que a lista fique vazia em caso de erro
        this.carregando = false;
      }
    });
  }

  excluirLivro(id: number | undefined): void {
    if (!id) {
      alert('ID do livro não encontrado');
      return;
    }
    
    if (confirm('Tem certeza que deseja excluir este livro?')) {
      this.livrosService.excluirLivro(id).subscribe({
        next: () => {
          this.carregarLivros(); // Recarrega a lista após excluir
        },
        error: (err: any) => {
          alert('Erro ao excluir livro');
        }
      });
    }
  }

  editarLivro(livro: Livro): void {
    // Só mostra no console por enquanto
    alert(`Editando livro: ${livro.titulo}\nImplemente a funcionalidade de edição aqui.`);
  }

  // Método opcional para recarregar a lista
  recarregarLivros(): void {
    this.carregarLivros();
  }

  // Método para trackBy do ngFor (melhora performance)
  trackByLivro(index: number, livro: Livro): number | undefined {
    return livro.id;
  }

  // Método para visualizar livro em modal separado
  visualizarLivro(livro: Livro): void {
    this.livroSelecionado = livro;
    this.mostrarModalVisualizacao = true;
  }

  // Método para fechar modal de visualização
  fecharModalVisualizacao(): void {
    this.livroSelecionado = null;
    this.mostrarModalVisualizacao = false;
  }

  // Método para limpar pesquisa
  limparPesquisa(): void {
    this.filtroPesquisa = '';
  }

  // Método para contar autores únicos
  getAutoresUnicos(): number {
    const autores = this.livros.map(livro => livro.autor);
    return new Set(autores).size;
  }

  // Método para contar gêneros únicos
  getGenerosUnicos(): number {
    const generos = this.livros
      .map(livro => livro.genero)
      .filter(genero => genero && genero.trim() !== '');
    return new Set(generos).size;
  }

  // Método para somar o estoque total dos livros
  getEstoqueTotal(): number {
    return this.livros.reduce((acc, l) => acc + (l.estoque || 0), 0);
  }

  get livrosFiltrados(): Livro[] {
    if (!this.filtroPesquisa.trim()) return this.livros;
    const termo = this.filtroPesquisa.trim().toLowerCase();
    return this.livros.filter(livro =>
      livro.titulo.toLowerCase().includes(termo) ||
      livro.autor.toLowerCase().includes(termo) ||
      (livro.genero && livro.genero.toLowerCase().includes(termo))
    );
  }

  abrirModalDetalhes(livro: Livro): void {
    this.livroSelecionado = livro;
    this.mostrarModalDetalhes = true;
  }

  abrirModalDetalhesDoVisualizacao(): void {
    if (this.livroSelecionado) {
      this.mostrarModalVisualizacao = false;
      this.mostrarModalDetalhes = true;
    }
  }

  fecharModalDetalhes(): void {
    this.livroSelecionado = null;
    this.mostrarModalDetalhes = false;
  }

  abrirVenda(livro: Livro) {
    this.vendaLivroId = livro.id ?? null;
    this.quantidadeVenda = 1;
    this.mensagemVenda = '';
    this.tipoMensagemVenda = '';
  }

  cancelarVenda() {
    this.vendaLivroId = null;
    this.mensagemVenda = '';
    this.tipoMensagemVenda = '';
  }

  confirmarVenda(livro: Livro) {
    if (!this.quantidadeVenda || this.quantidadeVenda < 1) {
      this.mensagemVenda = 'Informe uma quantidade válida.';
      this.tipoMensagemVenda = 'danger';
      return;
    }
    if (this.quantidadeVenda > (livro.estoque || 0)) {
      this.mensagemVenda = 'Quantidade maior que o estoque disponível.';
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
      error: (err) => {
        this.mensagemVenda = err?.error?.error || 'Erro ao registrar venda.';
        this.tipoMensagemVenda = 'danger';
        this.processandoVenda = false;
      }
    });
  }
} 