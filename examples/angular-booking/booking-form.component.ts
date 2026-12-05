import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';

@Component({
  selector: 'app-booking-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './booking-form.component.html',
})
export class BookingFormComponent {
  // Replace YOUR_FORM_ID or inject from src/environments/environment.ts
  private readonly endpointUrl = 'https://veratekform.com/f/YOUR_FORM_ID';

  bookingForm: FormGroup;
  isSubmitting = false;
  submitted = false;
  errorMessage: string | null = null;

  constructor(
    private readonly fb: FormBuilder,
    private readonly http: HttpClient
  ) {
    this.bookingForm = this.fb.group({
      _gotcha: [''],
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      consultation_type: ['architecture_review', [Validators.required]],
      preferred_date: ['', [Validators.required]],
      notes: ['', [Validators.required, Validators.minLength(10)]],
    });
  }

  onSubmit(): void {
    if (this.bookingForm.invalid) {
      this.bookingForm.markAllAsTouched();
      return;
    }

    if (this.isSubmitting) return;

    this.isSubmitting = true;
    this.submitted = false;
    this.errorMessage = null;

    const headers = new HttpHeaders({
      Accept: 'application/json',
    });

    this.http
      .post<{ success: boolean }>(this.endpointUrl, this.bookingForm.value, { headers })
      .subscribe({
        next: (response) => {
          this.isSubmitting = false;
          if (response?.success) {
            this.submitted = true;
            this.bookingForm.reset({
              _gotcha: '',
              consultation_type: 'architecture_review',
            });
          } else {
            this.errorMessage = 'Unexpected server response. Please try again.';
          }
        },
        error: (err: HttpErrorResponse) => {
          this.isSubmitting = false;
          const payload = err.error;
          switch (payload?.error) {
            case 'domain_not_allowed':
              this.errorMessage = 'Origin blocked by VeratekForm Allowed Domains (CORS).';
              break;
            case 'work_email_required':
              this.errorMessage = 'Please provide a permanent or business email address.';
              break;
            case 'email_blocked':
              this.errorMessage = 'This email address or domain cannot submit to this form.';
              break;
            case 'spam_detected':
              this.errorMessage = 'Submission blocked by automated anti-spam filter.';
              break;
            case 'monthly_limit_reached':
              this.errorMessage = 'Monthly submission limit reached for this form.';
              break;
            default:
              this.errorMessage =
                payload?.message || `Booking request failed (HTTP ${err.status || 'network'}).`;
          }
        },
      });
  }
}
