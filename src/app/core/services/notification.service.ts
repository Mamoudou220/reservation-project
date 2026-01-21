import { Injectable, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ToastComponent, ToastType } from '../../shared/components/toast.component';

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  private snackBar = inject(MatSnackBar);

  showToast(message: string, type: ToastType = 'info', duration: number = 4000): void {
    const snackBarRef = this.snackBar.openFromComponent(ToastComponent, {
      duration,
      horizontalPosition: 'right',
      verticalPosition: 'top',
      panelClass: [`toast-${type}`],
    });

    snackBarRef.instance.message = message;
    snackBarRef.instance.type = type;
  }

  success(message: string, duration?: number): void {
    this.showToast(message, 'success', duration);
  }

  error(message: string, duration?: number): void {
    this.showToast(message, 'error', duration);
  }

  warning(message: string, duration?: number): void {
    this.showToast(message, 'warning', duration);
  }

  info(message: string, duration?: number): void {
    this.showToast(message, 'info', duration);
  }
}
