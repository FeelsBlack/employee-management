import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const USERNAME_PATTERN = /^[a-zA-Z0-9._-]{3,40}$/;

export function requiredTrimmedValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  if (typeof value !== 'string' || value.trim().length === 0) {
    return { required: true };
  }
  return null;
}

export function usernameFormatValidator(control: AbstractControl): ValidationErrors | null {
  const raw = typeof control.value === 'string' ? control.value.trim() : '';
  if (!raw) {
    return null;
  }
  return USERNAME_PATTERN.test(raw) ? null : { usernameFormat: true };
}

export function uniqueUsernameValidator(isTaken: (username: string) => boolean): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const raw = typeof control.value === 'string' ? control.value.trim().toLowerCase() : '';
    if (!raw) {
      return null;
    }
    return isTaken(raw) ? { usernameTaken: true } : null;
  };
}

export function strictEmailValidator(control: AbstractControl): ValidationErrors | null {
  const raw = typeof control.value === 'string' ? control.value.trim() : '';
  if (!raw) {
    return null;
  }
  return EMAIL_PATTERN.test(raw) ? null : { invalidEmail: true };
}

export function maxTodayValidator(nowProvider: () => Date = () => new Date()): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const raw = typeof control.value === 'string' ? control.value.trim() : '';
    if (!raw) {
      return null;
    }

    const chosenDate = new Date(raw);
    if (Number.isNaN(chosenDate.getTime())) {
      return { invalidDate: true };
    }

    if (chosenDate.getTime() > nowProvider().getTime()) {
      return { futureDate: true };
    }

    return null;
  };
}

export function validDateTimeValidator(control: AbstractControl): ValidationErrors | null {
  const raw = typeof control.value === 'string' ? control.value.trim() : '';
  if (!raw) {
    return null;
  }

  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? { invalidDate: true } : null;
}

export function positiveNumberValidator(control: AbstractControl): ValidationErrors | null {
  const raw = control.value;
  if (raw === null || raw === undefined || String(raw).trim() === '') {
    return null;
  }

  const text = String(raw).trim();
  // Reject values containing non-numeric characters (e.g. "10juta" or "12,000")
  if (!/^\d+(\.\d+)?$/.test(text)) {
    return { notNumeric: true };
  }

  const numericValue = Number(text);
  if (!Number.isFinite(numericValue) || numericValue <= 0) {
    return { mustBePositive: true };
  }

  return null;
}
