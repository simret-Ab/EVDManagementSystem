import { Component, OnInit, Inject, Optional } from '@angular/core';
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
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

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
    MatChipsModule,
    MatDialogModule
  ],
  templateUrl: './add-agent.component.html',
  styleUrls: ['./add-agent.component.scss']
})
export class AddAgentComponent implements OnInit {
  addAgent: FormGroup;
  isEdit = false;
  saving = false;
  loading = false;

  // internal id for edit mode (not shown on form)
  private currentId: string | null = null;

  private apiBaseUrl = 'https://localhost:PORT/api'; // <-- set host and port
  createdAtDisplay = '';
  updatedAtDisplay = '';

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private http: HttpClient,
    private snack: MatSnackBar,
    @Optional() @Inject(MAT_DIALOG_DATA) public data: any,
    @Optional() private dialogRef?: MatDialogRef<AddAgentComponent>
  ) {
    // NOTE: removed id control - id should not be edited or shown
    this.addAgent = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      phoneNumber: ['', Validators.required],
      status: ['', Validators.required],
      createdAt: [{ value: '', disabled: true }],
      updatedAt: [{ value: '', disabled: true }]
    });
  }

  ngOnInit(): void {
    // support both dialog mode (data) and route mode (params)
    const dialogId = this.data?.id;
    if (dialogId) {
      this.isEdit = true;
      this.currentId = dialogId;
      this.loadAgent(dialogId);
      return;
    }

    this.route.paramMap.subscribe(async params => {
      const id = params.get('id');
      if (id) {
        this.isEdit = true;
        this.currentId = id;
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
        // if opened as dialog, close and indicate failure
        if (this.dialogRef) {
          this.dialogRef.close(false);
        } else {
          this.router.navigate(['/agents']);
        }
      },
      complete: () => (this.loading = false)
    });
  }

  onReset() {
    if (this.isEdit && this.currentId) {
      this.loadAgent(this.currentId);
      return;
    }
    this.addAgent.reset();
    const now = new Date();
    this.createdAtDisplay = now.toLocaleString();
    this.addAgent.patchValue({ createdAt: now });
  }

  onCancel() {
    if (this.dialogRef) {
      this.dialogRef.close(false);
      return;
    }
    this.router.navigate(['/agents']);
  }

  onSubmit() {
    if (this.addAgent.invalid) {
      this.addAgent.markAllAsTouched();
      return;
    }
    console.log(this.addAgent.value);

    this.saving = true;
    const raw = this.addAgent.getRawValue();
    if (this.isEdit && this.currentId) {
      // PUT to update
      const url = `${this.apiBaseUrl}/agents/${encodeURIComponent(this.currentId)}`;
      this.http.put(url, raw).subscribe({
        next: () => {
          this.snack.open('Agent updated', 'Close', { duration: 3000 });
          if (this.dialogRef) {
            this.dialogRef.close(true);
          } else {
            this.router.navigate(['/agents']);
          }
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
      this.http.post(url, raw).subscribe({
        next: () => {
          this.snack.open('Agent created', 'Close', { duration: 3000 });
          if (this.dialogRef) {
            this.dialogRef.close(true);
          } else {
            this.router.navigate(['/agents']);
          }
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