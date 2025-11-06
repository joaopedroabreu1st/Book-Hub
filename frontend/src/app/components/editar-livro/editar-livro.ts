import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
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
 * Componente para editar detalhes de livros.
 */
@Component({
  selector: 'app-editar-livro',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './editar-livro.html',
  styleUrl: './editar-livro.css'
})
export class EditarLivro implements OnInit {
  // Serviços injetados
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private livrosService = inject(LivrosService);
  private fb = inject(FormBuilder);

  editForm: FormGroup;
  livroId: number = 0;
  carregando: boolean = true;
  salvando: boolean = false;
  anoMaximo: number = new Date().getFullYear();
  generos: string[] = [
    'Ficção', 'Não-ficção', 'Romance', 'Mistério', 'Fantasia',
    'Ciência', 'História', 'Biografia', 'Tecnologia', 'Outro'
  ];

  constructor() {
    this.editForm = this.fb.group({
      titulo: ['', Validators.required],
      autor: ['', Validators.required],
      preco: [null, [Validators.required, Validators.min(0)]],
      estoque: [null, [Validators.required, Validators.min(0)]],
      ano: [null, [Validators.required, Validators.min(1000), Validators.max(this.anoMaximo)]],
      genero: ['', Validators.required],
      descricao: ['']
    });
  }

  ngOnInit(): void {
    // Busca o ID do livro nos parâmetros da URL
    this.route.params.subscribe(params => {
      this.livroId = +params['id']; // Convert to number
      this.carregarLivro();
    });
  }

  /**
 * Carrega os dados do livro do serviço com base no livroId.
 */
  carregarLivro(): void {
    this.carregando = true;
    this.livrosService.getLivroPorId(this.livroId).subscribe({
      next: (data: Livro) => {
        this.editForm.patchValue(data);
        this.carregando = false;
      },
      error: (error: any) => {
        console.error('Erro ao carregar dados do livro:', error);
        alert('Erro ao carregar dados do livro. Redirecionando para a lista de livros.');
        this.carregando = false;
        this.router.navigate(['/livros']);
      }
    });
  }

  /**
 * Salva os detalhes do livro atualizados.
 */
  salvarLivro(): void {
    if (this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }
    this.salvando = true;
    this.livrosService.atualizarLivro(this.livroId, this.editForm.value).subscribe({
      next: () => {
        alert('Livro atualizado com sucesso!');
        this.salvando = false;
        this.router.navigate(['/livros']);
      },
      error: (error: any) => {
        console.error('Erro ao atualizar livro:', error);
        alert('Erro ao atualizar livro. Verifique os dados e tente novamente.');
        this.salvando = false;
      }
    });
  }

  /**
 * Cancela o processo de edição e navega de volta para a lista de livros.
 */
  cancelar(): void {
    this.router.navigate(['/livros']);
  }
}

