import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { AuthService, DEMO_CREDENTIALS } from '@core/auth/auth.service';
import { LoginPageComponent } from './login-page.component';

describe('LoginPageComponent', () => {
  beforeEach(async () => {
    sessionStorage.clear();
    await TestBed.configureTestingModule({
      imports: [LoginPageComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  afterEach(() => {
    sessionStorage.clear();
  });

  it('shows inline validation errors when submitted empty', () => {
    const fixture = TestBed.createComponent(LoginPageComponent);
    fixture.detectChanges();

    fixture.componentInstance.submitLogin();
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Username wajib diisi.');
    expect(text).toContain('Password wajib diisi.');
  });

  it('shows an error alert for invalid credentials and stays logged out', () => {
    const fixture = TestBed.createComponent(LoginPageComponent);
    const auth = TestBed.inject(AuthService);
    fixture.detectChanges();

    fixture.componentInstance.loginForm.setValue({ username: 'wrong', password: 'wrong' });
    fixture.componentInstance.submitLogin();
    fixture.detectChanges();

    expect(auth.isLoggedIn()).toBeFalse();
    expect(fixture.nativeElement.textContent).toContain('Username atau password tidak sesuai');
  });

  it('navigates to /employees when hardcoded credentials are valid', () => {
    const fixture = TestBed.createComponent(LoginPageComponent);
    const router = TestBed.inject(Router);
    const navigateSpy = spyOn(router, 'navigateByUrl').and.resolveTo(true);
    fixture.detectChanges();

    fixture.componentInstance.loginForm.setValue({
      username: DEMO_CREDENTIALS.username,
      password: DEMO_CREDENTIALS.password,
    });
    fixture.componentInstance.submitLogin();

    expect(navigateSpy).toHaveBeenCalledWith('/employees');
  });
});
