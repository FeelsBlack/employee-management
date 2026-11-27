import { Component, computed, input } from '@angular/core';
import { EmployeeStatus } from '@features/employees/domain/employee.model';

@Component({
  selector: 'app-status-badge',
  templateUrl: './status-badge.component.html',
  styleUrl: './status-badge.component.scss',
})
export class StatusBadgeComponent {
  readonly status = input.required<EmployeeStatus>();

  readonly badgeClasses = computed(() => {
    switch (this.status()) {
      case 'Active':
        return 'bg-[#ecf7f0] text-[#23714a]';
      case 'Probation':
        return 'bg-[#eaf0f7] text-[#1f3f6b]';
      case 'On Leave':
        return 'bg-[#fef6e6] text-[#8a5308]';
      case 'Inactive':
        return 'bg-[#fdecec] text-[#a32020]';
    }
  });

  readonly dotClasses = computed(() => {
    switch (this.status()) {
      case 'Active':
        return 'bg-[#23714a]';
      case 'Probation':
        return 'bg-[#1f3f6b]';
      case 'On Leave':
        return 'bg-[#d98a1c]';
      case 'Inactive':
        return 'bg-[#c62f2f]';
    }
  });
}
