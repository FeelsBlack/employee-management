import { Component, ElementRef, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LucideArrowLeft, LucideSave, LucideUserX } from '@lucide/angular';
import { NotificationService } from '@core/notifications/notification.service';
import { toDateTimeLocalValue } from '@core/utils/format-date';
import {
  EMPLOYEE_GROUPS,
  EMPLOYEE_STATUSES,
  Employee,
  EmployeeStatus,
} from '../../domain/employee.model';
import {
  maxTodayValidator,
  positiveNumberValidator,
  requiredTrimmedValidator,
  strictEmailValidator,
  uniqueUsernameValidator,
  usernameFormatValidator,
  validDateTimeValidator,
} from '../../domain/employee.validators';
import { EmployeeStore } from '../../state/employee.store';
import { CurrencyInputComponent } from '@shared/ui/currency-input/currency-input.component';
import { DatetimePickerComponent } from '@shared/ui/datetime-picker/datetime-picker.component';
import { SearchableSelectComponent } from '@shared/ui/searchable-select/searchable-select.component';

@Component({
  selector: 'app-employee-add-page',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    CurrencyInputComponent,
    DatetimePickerComponent,
    SearchableSelectComponent,
    LucideArrowLeft,
    LucideSave,
    LucideUserX,
  ],
  templateUrl: './employee-add-page.component.html',
  styleUrl: './employee-add-page.component.scss',
})
export class EmployeeAddPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly hostRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly notifications = inject(NotificationService);
  readonly store = inject(EmployeeStore);

  readonly groups = EMPLOYEE_GROUPS;
  readonly statuses = EMPLOYEE_STATUSES;
  readonly maxBirthDate = toDateTimeLocalValue(new Date());

  readonly isEditMode = signal(false);
  readonly editingUsername = signal('');
  readonly editNotFound = signal(false);

  readonly employeeForm = this.fb.nonNullable.group({
    username: [
      '',
      [
        requiredTrimmedValidator,
        usernameFormatValidator,
        uniqueUsernameValidator((name) => this.store.hasUsername(name, this.editingUsername())),
      ],
    ],
    firstName: ['', [requiredTrimmedValidator]],
    lastName: ['', [requiredTrimmedValidator]],
    email: ['', [requiredTrimmedValidator, strictEmailValidator]],
    birthDate: ['', [requiredTrimmedValidator, maxTodayValidator()]],
    basicSalary: ['', [requiredTrimmedValidator, positiveNumberValidator]],
    status: ['', [requiredTrimmedValidator]],
    group: ['', [requiredTrimmedValidator]],
    description: ['', [requiredTrimmedValidator, validDateTimeValidator]],
  });

  ngOnInit(): void {
    const paramUsername = this.route.snapshot.paramMap.get('username');
    if (!paramUsername) {
      return;
    }

    const existing = this.store.findByUsername(paramUsername);
    this.isEditMode.set(true);

    if (!existing) {
      this.editNotFound.set(true);
      return;
    }

    this.editingUsername.set(existing.username);
    this.employeeForm.setValue({
      username: existing.username,
      firstName: existing.firstName,
      lastName: existing.lastName,
      email: existing.email,
      birthDate: this.formatForDateTimeInput(existing.birthDate),
      basicSalary: String(existing.basicSalary),
      status: existing.status,
      group: existing.group,
      description: this.formatForDateTimeInput(existing.description),
    });
    this.employeeForm.controls.username.updateValueAndValidity();
  }

  showError(field: keyof typeof this.employeeForm.controls): boolean {
    const control = this.employeeForm.controls[field];
    return control.invalid && (control.touched || control.dirty);
  }

  errorMessage(field: keyof typeof this.employeeForm.controls): string {
    const errors = this.employeeForm.controls[field].errors;
    if (!errors) {
      return '';
    }

    if (errors['required']) {
      return 'Field ini wajib diisi.';
    }
    if (errors['usernameFormat']) {
      return 'Gunakan 3–40 karakter huruf, angka, titik, garis bawah, atau tanda hubung tanpa spasi.';
    }
    if (errors['usernameTaken']) {
      return 'Username sudah terdaftar. Gunakan username lain.';
    }
    if (errors['invalidEmail']) {
      return 'Format email tidak valid (contoh: nama@domain.com).';
    }
    if (errors['futureDate']) {
      return 'Tanggal lahir tidak boleh melebihi hari ini.';
    }
    if (errors['invalidDate']) {
      return 'Format tanggal dan waktu tidak valid.';
    }
    if (errors['notNumeric']) {
      return 'Basic Salary harus berupa angka valid tanpa huruf atau simbol.';
    }
    if (errors['mustBePositive']) {
      return 'Basic Salary harus lebih besar dari 0.';
    }

    return 'Input tidak valid.';
  }

  saveEmployee(): void {
    if (this.employeeForm.invalid) {
      this.employeeForm.markAllAsTouched();
      this.focusFirstInvalidField();
      return;
    }

    const raw = this.employeeForm.getRawValue();
    const payload: Employee = {
      username: raw.username.trim().toLowerCase(),
      firstName: raw.firstName.trim(),
      lastName: raw.lastName.trim(),
      email: raw.email.trim(),
      birthDate: raw.birthDate.trim(),
      basicSalary: Number(raw.basicSalary.trim()),
      status: raw.status as EmployeeStatus,
      group: raw.group.trim(),
      description: raw.description.trim(),
    };

    if (this.isEditMode()) {
      this.store.updateEmployee(this.editingUsername(), payload);
      this.notifications.showSuccess(
        'Data Karyawan Diperbarui',
        `Perubahan untuk ${payload.firstName} ${payload.lastName} (@${payload.username}) berhasil disimpan.`,
      );
    } else {
      this.store.addEmployee(payload);
      this.notifications.showSuccess(
        'Karyawan Ditambahkan',
        `${payload.firstName} ${payload.lastName} (@${payload.username}) berhasil disimpan.`,
      );
    }

    void this.router.navigate(['/employees'], {
      queryParams: this.store.toUrlQueryParams(),
    });
  }

  cancel(): void {
    void this.router.navigate(['/employees'], {
      queryParams: this.store.toUrlQueryParams(),
    });
  }

  private formatForDateTimeInput(isoValue: string): string {
    const parsed = new Date(isoValue);
    return Number.isNaN(parsed.getTime()) ? '' : toDateTimeLocalValue(parsed);
  }

  private focusFirstInvalidField(): void {
    const fieldOrder: Array<keyof typeof this.employeeForm.controls> = [
      'username',
      'firstName',
      'lastName',
      'email',
      'birthDate',
      'basicSalary',
      'status',
      'group',
      'description',
    ];

    for (const key of fieldOrder) {
      if (this.employeeForm.controls[key].invalid) {
        const element = this.hostRef.nativeElement.querySelector<HTMLElement>(`#emp-${key}`);
        element?.focus();
        return;
      }
    }
  }
}
