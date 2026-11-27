// src/app/features/auth/reset-password/reset-password.component.ts
import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
    AbstractControl,
    FormBuilder,
    ReactiveFormsModule,
    ValidationErrors,
    Validators
} from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

function passwordsMatchValidator(group: AbstractControl): ValidationErrors | null {
    const newPassword = group.get('newPassword')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;

    if (!newPassword || !confirmPassword) {
        return null;
    }

    return newPassword === confirmPassword ? null : { passwordMismatch: true };
}

@Component({
    selector: 'app-reset-password',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterLink],
    templateUrl: './reset-password.component.html'
})
export class ResetPasswordComponent implements OnInit {
    private fb = inject(FormBuilder);
    private authService = inject(AuthService);
    private route = inject(ActivatedRoute);

    private token = '';
    successMessage: string | null = null;
    status = signal<'form' | 'success' | 'error'>('form');
    errorMessage = signal<string>('');

    resetForm = this.fb.group(
        {
            newPassword: ['', [
                Validators.required,
                Validators.minLength(8),
                Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d)/)
            ]],
            confirmPassword: ['', Validators.required]
        },
        { validators: passwordsMatchValidator }
    );

    isLoading = this.authService.isLoading;
    error = this.authService.error;

    ngOnInit(): void {
        this.token = this.route.snapshot.queryParamMap.get('token') || '';

        if (!this.token) {
            this.status.set('error');
            this.errorMessage.set('Invalid reset link');
        }
    }

    onSubmit(): void {
        if (!this.token) {
            this.status.set('error');
            this.errorMessage.set('Invalid reset link');
            return;
        }

        if (this.resetForm.invalid) {
            this.resetForm.markAllAsTouched();
            return;
        }

        this.errorMessage.set('');
        const newPassword = this.resetForm.controls.newPassword.value!;

        this.authService.resetPassword(this.token, newPassword).subscribe({
            next: (response) => {
                this.successMessage = response.message;
                this.status.set('success');
            },
            error: (err) => {
                this.status.set('error');
                this.errorMessage.set(
                    err?.error?.error?.message || 'Reset failed'
                );
            }
        });
    }

    get f() {
        return this.resetForm.controls;
    }
}