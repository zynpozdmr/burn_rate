import { Routes } from '@angular/router';
import { DashboardPage, SubscriptionsPage, WalletPage } from './pages';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'genel-bakis',
    pathMatch: 'full'
  },
  {
    path: 'genel-bakis',
    component: DashboardPage,
    title: 'Genel Bakış | BurnRate'
  },
  {
    path: 'aboneliklerim',
    component: SubscriptionsPage,
    title: 'Aboneliklerim | BurnRate'
  },
  {
    path: 'cuzdanim',
    component: WalletPage,
    title: 'Cüzdanım | BurnRate'
  },
  {
    path: '**',
    redirectTo: 'genel-bakis'
  }
];
