import { AfterViewInit, Component, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { MatTableModule } from '@angular/material/table';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { catchError, finalize, of } from 'rxjs';
import { AddAgentComponent } from '../Agent/add-agent.component'; // standalone component import (adjust path if needed)

interface Agent {
  id: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  status: 'Approved' | 'Pending' | 'Suspended' | 'Rejected';
  createdAt: string | Date | null;
  updatedAt: string | Date | null;
}

@Component({
  selector: 'app-agent-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    HttpClientModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatIconModule,
    MatButtonModule,
    MatToolbarModule,
    MatCardModule,
    MatSnackBarModule,
    MatChipsModule,
    MatDialogModule,
    AddAgentComponent
  ],
  templateUrl: './agent-list.component.html',
  styleUrls: ['./agent-list.component.scss']
})
export class AgentListComponent implements AfterViewInit {
  // removed 'id' from columns as requested
  displayedColumns = ['firstName', 'lastName', 'phoneNumber', 'status', 'createdAt', 'updatedAt', 'actions'];
  dataSource = new MatTableDataSource<Agent>([]);
  loading = false;

  // update this base url to your backend host/port
  private apiBaseUrl = 'https://localhost:5001/api'; // <-- set host and port

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private http: HttpClient,
    private router: Router,
    private snack: MatSnackBar,
    private dialog: MatDialog
  ) {}

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
    this.loadAgents();
  }

  loadAgents(): void {
    this.loading = true;
    const url = `${this.apiBaseUrl}/agents`; // expected GET
    this.http.get<Agent[]>(url).pipe(
      catchError(err => {
        console.error('Failed to load agents', err);
        this.snack.open('Unable to load agents. Check API URL/port.', 'Close', { duration: 4000 });
        return of([] as Agent[]);
      }),
      finalize(() => (this.loading = false))
    ).subscribe(agents => {
      // normalize dates
      const normalized = agents.map(a => ({
        ...a,
        createdAt: a.createdAt ? new Date(a.createdAt) : null,
        updatedAt: a.updatedAt ? new Date(a.updatedAt) : null
      }));
      this.dataSource.data = normalized;
    });
  }

  onAdd(): void {
    // open AddAgentComponent as a dialog for create (no id passed)
    const ref = this.dialog.open(AddAgentComponent, {
      width: '560px',
      data: {},
      panelClass: 'no-pad-dialog'
    });
    ref.afterClosed().subscribe(result => {
      // If dialog signalled success, reload list
      if (result === true) {
        this.loadAgents();
      }
    });
  }

  onEdit(agent: Agent): void {
    if (!agent?.id) return;
    // open AddAgentComponent as a dialog with id for editing
    const ref = this.dialog.open(AddAgentComponent, {
      width: '560px',
      data: { id: agent.id }
    });
    ref.afterClosed().subscribe(result => {
      if (result === true) {
        this.loadAgents();
      }
    });
  }

  onDelete(agent: Agent): void {
    if (!agent?.id) return;
    const ok = confirm(`Delete agent ${agent.firstName} ${agent.lastName} (${agent.id})?`);
    if (!ok) return;

    const url = `${this.apiBaseUrl}/agents/${encodeURIComponent(agent.id)}`; // expected DELETE
    this.http.delete(url).pipe(
      catchError(err => {
        console.error('Delete failed', err);
        this.snack.open('Delete failed. Try again.', 'Close', { duration: 3000 });
        return of(null);
      })
    ).subscribe(() => {
      this.snack.open('Agent deleted', 'Close', { duration: 2500 });
      // refresh list
      this.loadAgents();
    });
  }

  trackById(_: number, item: Agent) {
    return item.id;
  }
}