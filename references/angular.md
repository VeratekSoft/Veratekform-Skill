# Angular Reactive Forms Integration Guide

Integrate VeratekForm into modern Angular (16-19+ standalone components) using `ReactiveFormsModule` and `HttpClient`.

> **Prerequisite**: Ensure `provideHttpClient()` is registered in `app.config.ts` (or `HttpClientModule` in legacy `NgModule` apps).

---

## Standalone Component (`booking-form.component.ts`)

```typescript
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';

@Component({
  selector: 'app-contact-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './contact-form.component.html',
})
export class ContactFormComponent {
  private readonly endpoint = 'https://veratekform.com/f/YOUR_FORM_ID';

  form: FormGroup;
  isSubmitting = false;
  submitted = false;
  errorMessage: string | null = null;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient
  ) {
    this.form = this.fb.group({
      _gotcha: [''],
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      message: ['', [Validators.required, Validators.minLength(10)]],
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.submitted = false;
    this.errorMessage = null;

    const headers = new HttpHeaders({ Accept: 'application/json' });

    this.http
      .post<{ success: boolean }>(this.endpoint, this.form.value, { headers })
      .subscribe({
        next: (res) => {
          this.isSubmitting = false;
          if (res?.success) {
            this.submitted = true;
            this.form.reset({ _gotcha: '' });
          }
        },
        error: (err: HttpErrorResponse) => {
          this.isSubmitting = false;
          const apiErr = err.error;
          this.errorMessage =
            apiErr?.message ||
            apiErr?.error ||
            `Submission failed (HTTP ${err.status || 'network'}).`;
        },
      });
  }
}
```

### Template (`contact-form.component.html`)

```html
<form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate>
  <input
    type="text"
    name="_gotcha"
    formControlName="_gotcha"
    style="display: none"
    tabindex="-1"
    autocomplete="off"
    aria-hidden="true"
  />

  <div>
    <label for="ng-name">Full Name</label>
    <input id="ng-name" type="text" formControlName="name" />
    <small *ngIf="form.get('name')?.invalid && form.get('name')?.touched">
      Please enter your name (at least 2 characters).
    </small>
  </div>

  <div>
    <label for="ng-email">Email Address</label>
    <input id="ng-email" type="email" formControlName="email" />
    <small *ngIf="form.get('email')?.invalid && form.get('email')?.touched">
      Please enter a valid email address.
    </small>
  </div>

  <div>
    <label for="ng-message">Message</label>
    <textarea id="ng-message" rows="4" formControlName="message"></textarea>
    <small *ngIf="form.get('message')?.invalid && form.get('message')?.touched">
      Please include a message (at least 10 characters).
    </small>
  </div>

  <button type="submit" [disabled]="form.invalid || isSubmitting">
    {{ isSubmitting ? 'Sending...' : 'Send Message' }}
  </button>

  <p *ngIf="submitted" role="status">Thank you! Your message has been received.</p>
  <p *ngIf="errorMessage" role="alert">{{ errorMessage }}</p>
</form>
```

---

## Submitting File Attachments in Angular

When uploading files in Angular (Pro / Enterprise plans):
1. Do **not** pass a JSON object (`this.form.value`); Angular `FormData` upload requires building `const payload = new FormData()`, appending form values and `File` instances (`payload.append('attachment', file, file.name)`).
2. Omit any manual `Content-Type` header in `HttpHeaders`; pass only `new HttpHeaders({ Accept: 'application/json' })` so the browser sets the multipart boundary automatically.
3. Angular dev server runs on `http://localhost:4200`. Add `localhost:4200` to Allowed Domains in VeratekForm when CORS filtering is enabled.
