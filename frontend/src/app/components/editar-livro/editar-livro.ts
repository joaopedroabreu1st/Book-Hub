import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { LivrosService } from '../../services/livros';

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
  selector: 'app-editar-livro',
  imports: [CommonModule, FormsModule],
  templateUrl: './editar-livro.html',
  styleUrl: './editar-livro.css'
})
export class EditarLivro implements OnInit {
  livro: Livro = {
    titulo: '',
    autor: '',
    preco: 0,
    estoque: 0,
    ano: 0,
    genero: '',
    descricao: ''
  };
  
  livroId: number = 0;
  carregando: boolean = true;
  salvando: boolean = false;
  anoMaximo: number = new Date().getFullYear();
  generos: string[] = [
    'Ficção', 'Não-ficção', 'Romance', 'Mistério', 'Fantasia',
    'Ciência', 'História', 'Biografia', 'Tecnologia', 'Outro'
  ];
  erros: string[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private livrosService: LivrosService
  ) {}

  ngOnInit(): void {
    // Buscar o ID do livro da URL
    this.route.params.subscribe(params => {
      this.livroId = +params['id']; // Converte para number
      this.carregarLivro();
    });
  }

  carregarLivro(): void {
    this.carregando = true;
    this.livrosService.getLivroPorId(this.livroId).subscribe({
      next: (data: Livro) => {
        this.livro = data;
        this.carregando = false;
      },
      error: (err: any) => {
        alert('Erro ao carregar dados do livro');
        this.carregando = false;
        this.router.navigate(['/livros']);
      }
    });
  }

  salvarLivro(): void {
    this.erros = [];
    if (!this.validarFormulario()) {
      return;
    }
    this.salvando = true;
    this.livrosService.atualizarLivro(this.livroId, this.livro).subscribe({
      next: () => {
        alert('Livro atualizado com sucesso!');
        this.salvando = false;
        this.router.navigate(['/livros']);
      },
      error: (err: any) => {
        this.erros.push('Erro ao atualizar livro');
        this.salvando = false;
      }
    });
  }

  cancelar(): void {
    this.router.navigate(['/livros']);
  }

  private validarFormulario(): boolean {
    if (!this.livro.titulo.trim()) {
      this.erros.push('O título é obrigatório.');
    }
    if (!this.livro.autor.trim()) {
      this.erros.push('O autor é obrigatório.');
    }
    if (this.livro.preco <= 0) {
      this.erros.push('O preço deve ser maior que zero.');
    }
    if (this.livro.estoque < 0) {
      this.erros.push('O estoque não pode ser negativo.');
    }
    if (this.livro.ano && (this.livro.ano < 1900 || this.livro.ano > this.anoMaximo)) {
      this.erros.push(`O ano deve estar entre 1900 e ${this.anoMaximo}.`);
    }
    return this.erros.length === 0;
  }
}
