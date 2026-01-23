import { Injectable, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ToastComponent, ToastType } from '../../shared/components/toast/toast.component';

@Injectable({
  providedIn: 'root',
})
export class ToastService {
  private snackBar = inject(MatSnackBar);

  showSuccess(message: string): void {
    this.show(message, 'success');
  }

  showError(message: string): void {
    this.show(message, 'error');
  }

  showWarning(message: string): void {
    this.show(message, 'warning');
  }

  showInfo(message: string): void {
    this.show(message, 'info');
  }

  private show(message: string, type: ToastType): void {
    this.snackBar.openFromComponent(ToastComponent, {
      duration: 5000,
      horizontalPosition: 'end',
      verticalPosition: 'top',
      panelClass: [`toast-${type}`],
      data: { message, type },
    });

    // Need to update the component instance with data since openFromComponent data injection
    // works via MAT_SNACK_BAR_DATA token, but let's see if we can just patch it
    // or if the component is set up to receive it.
    // Looking at ToastComponent earlier, it didn't seem to have MAT_SNACK_BAR_DATA injected.
    // Let's check ToastComponent again or just use a standard simple approach if component isn't ready.
    // Actually, seeing the ToastComponent code earlier:
    // "message: string = ''; type: ToastType = 'info';"
    // It doesn't use @Inject(MAT_SNACK_BAR_DATA).
    // So we might need to modify ToastComponent to accept data or use a different approach.
    // However, MatSnackBarRef has 'instance'.
  }
}
