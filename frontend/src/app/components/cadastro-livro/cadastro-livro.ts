import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { LivrosService } from '../../services/livros';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';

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
}

@Component({
  selector: 'app-cadastro-livro',
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  templateUrl: './cadastro-livro.html',
  styleUrl: './cadastro-livro.css'
})
export class CadastroLivro {
  cadastroForm: FormGroup;
  salvando: boolean = false;
  livroCadastrado: boolean = false;
  generos: string[] = [
    'Ficção', 'Não-ficção', 'Romance', 'Mistério', 'Fantasia', 'Ciência', 'História', 'Biografia', 'Tecnologia', 'Outro'
  ];

  constructor(
    private router: Router,
    private livrosService: LivrosService,
    private fb: FormBuilder
  ) {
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

  salvarLivro(): void {
    if (this.cadastroForm.invalid) return;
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
      error: () => {
        alert('Erro ao cadastrar livro');
        this.salvando = false;
      }
    });
  }

  onCapaSelecionada(event: any): void {
    // Só pra não dar erro no template
  }
}
