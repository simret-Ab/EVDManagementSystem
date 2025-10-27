
import type { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'agents',
    loadComponent: () => import('./agent-list/agent-list.component').then(m => m.AgentListComponent)
  },
  {
    path: 'agents/new',
    loadComponent: () => import('./Agent/add-agent.component').then(m => m.AddAgentComponent)
  },
  {
    path: 'agents/:id/edit',
    loadComponent: () => import('./Agent/add-agent.component').then(m => m.AddAgentComponent)
  },
  { path: '', redirectTo: 'agents', pathMatch: 'full' },
  { path: '**', redirectTo: 'agents' }
];
