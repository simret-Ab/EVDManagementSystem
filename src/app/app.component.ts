import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { AddAgentComponent } from './Agent/add-agent.component';
import { AgentListComponent } from './agent-list/agent-list.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet,AddAgentComponent,AgentListComponent],
  templateUrl: './app.component.html',
    styleUrls: ['./app.component.scss']
})
export class AppComponent {
  title = 'EVDManagementSystem';
}
