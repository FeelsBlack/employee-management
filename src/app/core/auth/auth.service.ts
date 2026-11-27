import { Injectable, computed, signal } from '@angular/core';

export interface AuthUser {
  username: string;
  displayName: string;
  role: string;
}

export interface LoginResult {
  success: boolean;
  message?: string;
}

const SESSION_KEY = 'emp_backoffice_session';

// Hardcoded demo account for this client-side assessment
export const DEMO_CREDENTIALS = {
  username: 'admin',
  password: 'admin123',
} as const;

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly userState = signal<AuthUser | null>(this.readStoredSession());

  readonly currentUser = this.userState.asReadonly();
  readonly isLoggedIn = computed(() => this.userState() !== null);

  login(username: string, password: string): LoginResult {
    const cleanUsername = username.trim();

    if (cleanUsername === DEMO_CREDENTIALS.username && password === DEMO_CREDENTIALS.password) {
      const user: AuthUser = {
        username: cleanUsername,
        displayName: 'Admin Backoffice',
        role: 'HR Operations',
      };

      this.userState.set(user);
      this.saveSession(user);
      return { success: true };
    }

    return {
      success: false,
      message: 'Username atau password tidak sesuai. Periksa kembali kredensial Anda.',
    };
  }

  logout(): void {
    this.userState.set(null);
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore storage errors in restricted browser modes
    }
  }

  private readStoredSession(): AuthUser | null {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (!raw) {
        return null;
      }

      const parsed: unknown = JSON.parse(raw);
      if (
        typeof parsed === 'object' &&
        parsed !== null &&
        'username' in parsed &&
        typeof parsed.username === 'string' &&
        'displayName' in parsed &&
        typeof parsed.displayName === 'string' &&
        'role' in parsed &&
        typeof parsed.role === 'string'
      ) {
        return {
          username: parsed.username,
          displayName: parsed.displayName,
          role: parsed.role,
        };
      }
    } catch {
      // Ignore corrupted session entries
    }

    return null;
  }

  private saveSession(user: AuthUser): void {
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
    } catch {
      // Session still lives in memory via Signal
    }
  }
}
