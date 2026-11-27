import { TestBed } from '@angular/core/testing';
import { AuthService, DEMO_CREDENTIALS } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(AuthService);
  });

  afterEach(() => {
    sessionStorage.clear();
  });

  it('rejects invalid credentials and keeps user logged out', () => {
    const result = service.login('wrong', 'pass');
    expect(result.success).toBeFalse();
    expect(service.isLoggedIn()).toBeFalse();
  });

  it('authenticates with valid hardcoded credentials and clears state on logout', () => {
    const result = service.login(DEMO_CREDENTIALS.username, DEMO_CREDENTIALS.password);
    expect(result.success).toBeTrue();
    expect(service.isLoggedIn()).toBeTrue();
    expect(service.currentUser()?.username).toBe(DEMO_CREDENTIALS.username);

    service.logout();
    expect(service.isLoggedIn()).toBeFalse();
    expect(service.currentUser()).toBeNull();
  });
});
