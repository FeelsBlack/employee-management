import { Component, HostListener, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { LucideBuilding2, LucideLogOut, LucideMenu, LucideUsers, LucideX } from '@lucide/angular';
import { filter, map } from 'rxjs';
import { AuthService } from '@core/auth/auth.service';
import { NotificationService } from '@core/notifications/notification.service';

@Component({
  selector: 'app-backoffice-layout',
  imports: [
    RouterOutlet,
    RouterLink,
    LucideBuilding2,
    LucideLogOut,
    LucideMenu,
    LucideUsers,
    LucideX,
  ],
  templateUrl: './backoffice-layout.component.html',
  styleUrl: './backoffice-layout.component.scss',
})
export class BackofficeLayoutComponent {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly notifications = inject(NotificationService);

  readonly mobileMenuOpen = signal(false);

  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  // Strip query params so "/employees?q=budi", "/employees/add", and "/employees/:username" all match cleanly
  private readonly currentPath = computed(() => this.currentUrl().split('?')[0]);

  readonly isEmployeeListActive = computed(() => this.currentPath().startsWith('/employees'));

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.mobileMenuOpen()) {
      this.mobileMenuOpen.set(false);
    }
  }

  logout(): void {
    this.mobileMenuOpen.set(false);
    this.auth.logout();
    this.notifications.clearAll();
    void this.router.navigate(['/login']);
  }
}
