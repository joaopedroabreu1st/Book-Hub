import { Component, OnInit, inject } from '@angular/core';
import { LivrosService } from '../../services/livros';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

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
 * Componente para registrar vendas de livros.
 */
@Component({
  selector: 'app-venda-livro',
  templateUrl: './venda-livro.html',
  styleUrl: './venda-livro.css',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule]
})
export class VendaLivro implements OnInit {
  // Serviços injetados
  private livrosService = inject(LivrosService);
  private fb = inject(FormBuilder);

  vendaForm!: FormGroup; // Grupo de formulário para registro de venda
  livros: Livro[] = []; // Lista de livros disponíveis
  valorTotal: number = 0; // Valor total da venda
  mensagem: string = ''; // Mensagem a ser exibida após a tentativa de venda
  vendaConcluida: boolean = false; // Flag para indicar se a venda foi bem-sucedida

  constructor() {
    // Inicializa o formulário
    this.vendaForm = this.fb.group({
      livro: [null, Validators.required],
      quantidade: [1, [Validators.required, Validators.min(1)]]
    });
  }

  ngOnInit() {
    // Busca todos os livros para o dropdown
    this.livrosService.getLivros().subscribe({
      next: (livros) => {
        this.livros = livros;
        if (!this.livros || this.livros.length === 0) {
          this.mensagem = 'Nenhum livro registrado disponível para venda.';
        }
      },
      error: (error) => {
        console.error('Erro ao carregar livros:', error);
        this.mensagem = 'Erro ao carregar livros. Verifique sua conexão ou tente novamente.';
        this.livros = [];
      }
    });
    // Assina as mudanças na seleção do livro e na quantidade para atualizar o valor total
    this.vendaForm.valueChanges.subscribe(() => this.atualizarValorTotal());
  }

  /**
 * Atualiza o valor total da venda com base no livro selecionado e na quantidade.
 */
  atualizarValorTotal(): void {
    const livro = this.vendaForm.value.livro;
    const quantidade = this.vendaForm.value.quantidade || 0;
    this.valorTotal = livro ? livro.preco * quantidade : 0;
  }

  /**
 * Envia a venda para o backend.
 */
  registrarVenda(): void {
    if (this.vendaForm.invalid) {
      this.vendaForm.markAllAsTouched();
      return;
    }
    const livro = this.vendaForm.value.livro;
    if (!livro || !livro.id) {
      this.mensagem = 'Livro inválido.';
      return;
    }

    // Verifica se há estoque suficiente antes de registrar a venda
    if (livro.estoque < this.vendaForm.value.quantidade) {
      this.mensagem = 'Estoque insuficiente para este livro.';
      return;
    }

    const venda = {
      livro_id: livro.id as number,
      quantidade: this.vendaForm.value.quantidade,
      valor_total: this.valorTotal
    };

    this.livrosService.registrarVenda(venda).subscribe({
      next: (res) => {
        this.mensagem = `Venda concluída com sucesso! Total pago: R$ ${this.valorTotal.toFixed(2)}`;
        this.vendaConcluida = true;
        this.vendaForm.reset({ livro: null, quantidade: 1 });
        this.valorTotal = 0;
        // Recarrega os livros para atualizar a exibição do estoque
        this.livrosService.getLivros().subscribe(updatedLivros => {
          this.livros = updatedLivros;
        });
        setTimeout(() => {
          this.mensagem = '';
          this.vendaConcluida = false;
        }, 4000);
      },
      error: (error) => {
        console.error('Erro ao registrar venda:', error);
        this.mensagem = error.error?.error || 'Erro ao registrar venda';
        this.vendaConcluida = false;
      }
    });
  }
}

