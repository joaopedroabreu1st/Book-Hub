import { Routes } from '@angular/router';
import { ListaLivrosComponent } from './components/lista-livros/lista-livros.component';
import { CadastroLivro } from './components/cadastro-livro/cadastro-livro';
import { EditarLivro } from './components/editar-livro/editar-livro';
import { VendaLivro } from './components/venda-livro/venda-livro';

export const routes: Routes = [
  { path: '', redirectTo: '/livros', pathMatch: 'full' },
  { path: 'livros', component: ListaLivrosComponent },
  { path: 'cadastrar', component: CadastroLivro },
  { path: 'editar/:id', component: EditarLivro },
  { path: 'venda', component: VendaLivro }
];
