import { Component, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../../core/services/auth.service';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-client-profile',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './client-profile.component.html',
  styleUrl: './client-profile.component.scss',
})
export class ClientProfileComponent {
  private authService = inject(AuthService);
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);

  currentUser = this.authService.currentUser;
  isEditing = signal(false);
  isLoading = this.authService.isLoading;

  profileForm = this.fb.group({
    firstName: ['', [Validators.required, Validators.minLength(2)]],
    lastName: ['', [Validators.required, Validators.minLength(2)]],
    email: [{ value: '', disabled: true }, [Validators.required, Validators.email]],
  });

  constructor() {
    effect(() => {
      const user = this.currentUser();
      if (user) {
        this.profileForm.patchValue({
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
        });
      }
    });
  }

  toggleEdit() {
    this.isEditing.update((v) => !v);
    if (!this.isEditing()) {
      // Reset form to current user data if cancelling
      const user = this.currentUser();
      if (user) {
        this.profileForm.patchValue({
          firstName: user.firstName,
          lastName: user.lastName,
        });
      }
    }
  }

  async onSubmit() {
    if (this.profileForm.invalid) return;

    try {
      const { firstName, lastName } = this.profileForm.value;
      await this.authService.updateProfile({
        firstName: firstName!,
        lastName: lastName!,
      });

      this.isEditing.set(false);
      this.snackBar.open('Profil mis à jour avec succès', 'Fermer', {
        duration: 3000,
        panelClass: ['success-snackbar'],
      });
    } catch (error) {
      this.snackBar.open('Erreur lors de la mise à jour du profil', 'Fermer', {
        duration: 3000,
        panelClass: ['error-snackbar'],
      });
    }
  }
}
