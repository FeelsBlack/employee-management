import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  LucideArrowLeft,
  LucideBriefcase,
  LucideCalendar,
  LucideClock,
  LucideMail,
  LucidePencil,
  LucideUser,
  LucideUserX,
  LucideWallet,
} from '@lucide/angular';
import { map } from 'rxjs';
import { formatRupiah } from '@core/utils/format-currency';
import { formatDateTime } from '@core/utils/format-date';
import { EmployeeStore } from '../../state/employee.store';
import { StatusBadgeComponent } from '@shared/ui/status-badge/status-badge.component';

@Component({
  selector: 'app-employee-detail-page',
  imports: [
    RouterLink,
    StatusBadgeComponent,
    LucideArrowLeft,
    LucideBriefcase,
    LucideCalendar,
    LucideClock,
    LucideMail,
    LucidePencil,
    LucideUser,
    LucideUserX,
    LucideWallet,
  ],
  templateUrl: './employee-detail-page.component.html',
  styleUrl: './employee-detail-page.component.scss',
})
export class EmployeeDetailPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly store = inject(EmployeeStore);

  private readonly usernameParam = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('username') ?? '')),
    { initialValue: this.route.snapshot.paramMap.get('username') ?? '' },
  );

  readonly employee = computed(() => this.store.findByUsername(this.usernameParam()));

  readonly initials = computed(() => {
    const emp = this.employee();
    if (!emp) {
      return '?';
    }
    return `${emp.firstName.charAt(0)}${emp.lastName.charAt(0)}`.toUpperCase();
  });

  readonly formattedSalary = computed(() => {
    const emp = this.employee();
    return emp ? formatRupiah(emp.basicSalary) : '-';
  });

  readonly formattedBirthDate = computed(() => {
    const emp = this.employee();
    return emp ? formatDateTime(emp.birthDate) : '-';
  });

  readonly formattedDescription = computed(() => {
    const emp = this.employee();
    return emp ? formatDateTime(emp.description) : '-';
  });

  // Navigates back to Employee List while keeping the previous search/filter/sort/paging params intact
  goBackToList(): void {
    void this.router.navigate(['/employees'], {
      queryParams: this.store.toUrlQueryParams(),
    });
  }
}
