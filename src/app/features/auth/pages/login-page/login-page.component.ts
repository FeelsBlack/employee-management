import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  LucideAlertCircle,
  LucideBuilding2,
  LucideEye,
  LucideEyeOff,
  LucideLogIn,
} from '@lucide/angular';
import { AuthService, DEMO_CREDENTIALS } from '@core/auth/auth.service';
import { requiredTrimmedValidator } from '@features/employees/domain/employee.validators';

@Component({
  selector: 'app-login-page',
  imports: [
    ReactiveFormsModule,
    LucideAlertCircle,
    LucideBuilding2,
    LucideEye,
    LucideEyeOff,
    LucideLogIn,
  ],
  templateUrl: './login-page.component.html',
  styleUrl: './login-page.component.scss',
})
export class LoginPageComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  private readonly usernameInput = viewChild<ElementRef<HTMLInputElement>>('usernameInput');
  private readonly passwordInput = viewChild<ElementRef<HTMLInputElement>>('passwordInput');

  readonly demoCredentials = DEMO_CREDENTIALS;
  readonly showPassword = signal(false);
  readonly authError = signal('');

  readonly loginForm = this.fb.nonNullable.group({
    username: ['', [requiredTrimmedValidator]],
    password: ['', [requiredTrimmedValidator]],
  });

  hasError(field: 'username' | 'password'): boolean {
    const control = this.loginForm.controls[field];
    return control.invalid && (control.touched || control.dirty);
  }

  submitLogin(): void {
    this.authError.set('');

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      if (this.loginForm.controls.username.invalid) {
        this.usernameInput()?.nativeElement.focus();
      } else if (this.loginForm.controls.password.invalid) {
        this.passwordInput()?.nativeElement.focus();
      }
      return;
    }

    const { username, password } = this.loginForm.getRawValue();
    const result = this.auth.login(username, password);

    if (!result.success) {
      this.authError.set(result.message ?? 'Login gagal.');
      return;
    }

    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    const safeTarget =
      returnUrl && returnUrl.startsWith('/') && !returnUrl.startsWith('//')
        ? returnUrl
        : '/employees';

    void this.router.navigateByUrl(safeTarget);
  }
}
