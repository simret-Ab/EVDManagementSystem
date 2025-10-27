import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatChipsModule } from '@angular/material/chips';

@Component({
  selector: 'app-add-agent',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    HttpClientModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatChipsModule
  ],
  templateUrl: './add-agent.component.html',
  styleUrls: ['./add-agent.component.scss']
})
export class AddAgentComponent implements OnInit {
  addAgent: FormGroup;
  isEdit = false;
  saving = false;
  loading = false;
         
  private apiBaseUrl = 'https://localhost:PORT/api'; // <-- set host and port
  createdAtDisplay = '';
  updatedAtDisplay = '';

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private http: HttpClient,
    private snack: MatSnackBar
  ) {
    this.addAgent = this.fb.group({
      id: [{ value: '', disabled: true }],
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      phoneNumber: ['', Validators.required],
      status: ['', Validators.required],
      createdAt: [{ value: '', disabled: true }],
      updatedAt: [{ value: '', disabled: true }]
    });
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe(async params => {
      const id = params.get('id');
      if (id) {
        this.isEdit = true;
        this.loadAgent(id);
      } else {
        this.isEdit = false;
        // new: set createdAt to now
        const now = new Date();
        this.createdAtDisplay = now.toLocaleString();
        this.updatedAtDisplay = '';
        this.addAgent.patchValue({ createdAt: now });
      }
    });
  }

  private loadAgent(id: string) {
    this.loading = true;
    const url = `${this.apiBaseUrl}/agents/${encodeURIComponent(id)}`; // expected GET
    this.http.get<any>(url).subscribe({
      next: agent => {
        // patch values (convert dates)
        const created = agent.createdAt ? new Date(agent.createdAt) : null;
        const updated = agent.updatedAt ? new Date(agent.updatedAt) : null;
        this.addAgent.patchValue({
          id: agent.id,
          firstName: agent.firstName,
          lastName: agent.lastName,
          phoneNumber: agent.phoneNumber,
          status: agent.status,
          createdAt: created,
          updatedAt: updated
        });
        this.createdAtDisplay = created ? created.toLocaleString() : '';
        this.updatedAtDisplay = updated ? updated.toLocaleString() : '';
      },
      error: err => {
        console.error('Failed to load agent', err);
        this.snack.open('Failed to load agent data', 'Close', { duration: 4000 });
        this.router.navigate(['/agents']);
      },
      complete: () => (this.loading = false)
    });
  }

  onReset() {
    if (this.isEdit) {
      const id = this.addAgent.get('id')?.value;
      if (id) this.loadAgent(id);
      return;
    }
    this.addAgent.reset();
    const now = new Date();
    this.createdAtDisplay = now.toLocaleString();
    this.addAgent.patchValue({ createdAt: now });
  }

  onCancel() {
    this.router.navigate(['/agents']);
  }

  onSubmit() {
    if (this.addAgent.invalid) {
      this.addAgent.markAllAsTouched();
      return;
    }

    this.saving = true;
    const payload = this.addAgent.getRawValue(); // includes disabled id
    if (this.isEdit && payload.id) {
      // PUT to update
      const url = `${this.apiBaseUrl}/agents/${encodeURIComponent(payload.id)}`;
      this.http.put(url, payload).subscribe({
        next: () => {
          this.snack.open('Agent updated', 'Close', { duration: 3000 });
          this.router.navigate(['/agents']);
        },
        error: err => {
          console.error('Update failed', err);
          this.snack.open('Update failed', 'Close', { duration: 4000 });
          this.saving = false;
        }
      });
    } else {
      // POST to create
      const url = `${this.apiBaseUrl}/agents`;
      this.http.post(url, payload).subscribe({
        next: () => {
          this.snack.open('Agent created', 'Close', { duration: 3000 });
          this.router.navigate(['/agents']);
        },
        error: err => {
          console.error('Create failed', err);
          this.snack.open('Create failed', 'Close', { duration: 4000 });
          this.saving = false;
        }
      });
    }
  }
}
