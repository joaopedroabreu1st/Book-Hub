import { Component, OnInit } from '@angular/core';
import { LivrosService } from '../../services/livros';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-venda-livro',
  templateUrl: './venda-livro.html',
  styleUrl: './venda-livro.css',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule]
})
export class VendaLivro implements OnInit {
  livros: any[] = [];
  vendaForm: FormGroup;
  mensagem: string = '';
  valorTotal: number = 0;
  vendaConcluida: boolean = false;

  constructor(private livrosService: LivrosService, private fb: FormBuilder) {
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
        console.log('Livros carregados:', this.livros);
        if (!this.livros || this.livros.length === 0) {
          this.mensagem = 'Nenhum livro cadastrado disponível para venda.';
        }
      },
      error: (err) => {
        console.error('Erro ao carregar livros:', err);
        this.mensagem = 'Erro ao carregar livros. Verifique sua conexão ou tente novamente.';
        this.livros = [];
      }
    });
    // Atualiza valor total ao mudar campos
    this.vendaForm.valueChanges.subscribe(() => this.atualizarValorTotal());
  }

  atualizarValorTotal() {
    const livro = this.vendaForm.value.livro;
    const quantidade = this.vendaForm.value.quantidade || 0;
    this.valorTotal = livro ? livro.preco * quantidade : 0;
  }

  // Envia a venda para o backend
  registrarVenda() {
    if (this.vendaForm.invalid) return;
    const livro = this.vendaForm.value.livro;
    if (!livro || !livro.id) {
      this.mensagem = 'Livro inválido.';
      return;
    }
    const venda = {
      livro_id: livro.id as number,
      quantidade: this.vendaForm.value.quantidade,
      valor_total: this.valorTotal
    };
    this.livrosService.registrarVenda(venda).subscribe({
      next: (res) => {
        this.mensagem = `Venda concluída com sucesso! Valor pago: R$ ${this.valorTotal.toFixed(2)}`;
        this.vendaConcluida = true;
        this.vendaForm.reset({ livro: null, quantidade: 1 });
        this.valorTotal = 0;
        setTimeout(() => {
          this.mensagem = '';
          this.vendaConcluida = false;
        }, 4000);
      },
      error: (err) => {
        this.mensagem = err.error?.error || 'Erro ao registrar venda';
        this.vendaConcluida = false;
      }
    });
  }
}
