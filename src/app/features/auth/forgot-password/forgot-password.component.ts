// src/app/features/auth/forgot-password/forgot-password.component.ts
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
    selector: 'app-forgot-password',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterLink],
    templateUrl: './forgot-password.component.html'
})
export class ForgotPasswordComponent {
    private fb = inject(FormBuilder);
    private authService = inject(AuthService);

    successMessage: string | null = null;

    forgotForm = this.fb.group({
        email: ['', [Validators.required, Validators.email]]
    });

    isLoading = this.authService.isLoading;
    error = this.authService.error;

    onSubmit(): void {
        if (this.forgotForm.invalid) {
            this.forgotForm.markAllAsTouched();
            return;
        }

        this.successMessage = null;
        const email = this.forgotForm.controls.email.value!;

        this.authService.forgotPassword(email).subscribe({
            next: (response) => {
                this.successMessage = response.message;
            },
            error: (err) => {
                console.error('Forgot password failed:', err);
            }
        });
    }

    get f() {
        return this.forgotForm.controls;
    }
}