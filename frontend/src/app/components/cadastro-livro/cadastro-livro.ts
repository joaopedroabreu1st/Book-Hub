import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { LivrosService } from '../../services/livros';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';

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
 * Componente para registrar novos livros.
 */
@Component({
  selector: 'app-cadastro-livro',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  templateUrl: './cadastro-livro.html',
  styleUrl: './cadastro-livro.css'
})
export class CadastroLivro {
  // Serviços injetados
  private router = inject(Router);
  private livrosService = inject(LivrosService);
  private fb = inject(FormBuilder);

  cadastroForm: FormGroup;
  salvando: boolean = false;
  livroCadastrado: boolean = false;
  generos: string[] = [
    'Ficção', 'Não-ficção', 'Romance', 'Mistério', 'Fantasia', 'Ciência', 'História', 'Biografia', 'Tecnologia', 'Outro'
  ];

  constructor() {
    this.cadastroForm = this.fb.group({
      titulo: ['', Validators.required],
      autor: ['', Validators.required],
      preco: [null, [Validators.required, Validators.min(0)]],
      estoque: [null, [Validators.required, Validators.min(0)]],
      ano: [null, [Validators.required, Validators.min(1000), Validators.max(9999)]],
      genero: ['', Validators.required],
      descricao: ['']
    });
  }

  /**
 * Salva um novo livro na biblioteca.
 */
  salvarLivro(): void {
    if (this.cadastroForm.invalid) {
      // Marca todos os campos como tocados para exibir erros de validação
      this.cadastroForm.markAllAsTouched();
      return;
    }

    this.salvando = true;
    this.livrosService.adicionarLivro(this.cadastroForm.value).subscribe({
      next: () => {
        this.salvando = false;
        this.livroCadastrado = true;
        this.cadastroForm.reset();
        setTimeout(() => {
          this.livroCadastrado = false;
          this.router.navigate(['/livros']);
        }, 2000);
      },
      error: (error) => {
        console.error('Erro ao salvar o livro:', error);
        alert('Erro ao cadastrar livro. Verifique os dados e tente novamente.');
        this.salvando = false;
      }
    });
  }

  /**
 * Placeholder para a lógica de seleção de capa (se houver).
 * @param event O evento de seleção de arquivo.
 */
  onCapaSelecionada(event: any): void {
    // Placeholder para implementação futura
  }
}

