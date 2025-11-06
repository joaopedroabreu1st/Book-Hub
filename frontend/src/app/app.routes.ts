import { Routes } from '@angular/router';
import { ListaLivrosComponent } from './components/lista-livros/lista-livros.component';
import { CadastroLivro } from './components/cadastro-livro/cadastro-livro';
import { EditarLivro } from './components/editar-livro/editar-livro';
import { VendaLivro } from './components/venda-livro/venda-livro';
import { authGuard } from './guards/auth.guard';

/**
 * Define as rotas da aplicação.
 */
export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'livros', component: ListaLivrosComponent },
  { path: 'cadastrar', component: CadastroLivro, canActivate: [authGuard] },
  { path: 'editar/:id', component: EditarLivro, canActivate: [authGuard] },
  { path: 'venda', component: VendaLivro, canActivate: [authGuard] },
  { path: 'login', loadComponent: () => import('./components/login/login').then(m => m.LoginComponent) }
];
