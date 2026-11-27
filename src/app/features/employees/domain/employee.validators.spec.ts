import { FormControl } from '@angular/forms';
import {
  maxTodayValidator,
  positiveNumberValidator,
  requiredTrimmedValidator,
  strictEmailValidator,
  uniqueUsernameValidator,
} from './employee.validators';

describe('Employee validators', () => {
  it('rejects empty or whitespace-only values', () => {
    expect(requiredTrimmedValidator(new FormControl('   '))).toEqual({ required: true });
    expect(requiredTrimmedValidator(new FormControl('Budi'))).toBeNull();
  });

  it('validates email format strictly', () => {
    expect(strictEmailValidator(new FormControl('not-an-email'))).toEqual({ invalidEmail: true });
    expect(strictEmailValidator(new FormControl('budi@domain'))).toEqual({ invalidEmail: true });
    expect(strictEmailValidator(new FormControl('budi@acmecorp.example'))).toBeNull();
  });

  it('blocks birthDate values in the future while accepting past dates', () => {
    const fixedNow = () => new Date('2026-11-27T12:00:00');
    const validator = maxTodayValidator(fixedNow);

    expect(validator(new FormControl('2026-11-28T09:00'))).toEqual({ futureDate: true });
    expect(validator(new FormControl('1995-05-10T08:00'))).toBeNull();
    expect(validator(new FormControl('2026-11-27T12:00'))).toBeNull();
  });

  it('enforces positive numeric values for basicSalary', () => {
    expect(positiveNumberValidator(new FormControl('10juta'))).toEqual({ notNumeric: true });
    expect(positiveNumberValidator(new FormControl('0'))).toEqual({ mustBePositive: true });
    expect(positiveNumberValidator(new FormControl('12500000.50'))).toBeNull();
  });

  it('detects taken usernames case-insensitively', () => {
    const taken = new Set(['budi.santoso']);
    const validator = uniqueUsernameValidator((name) => taken.has(name));

    expect(validator(new FormControl('Budi.Santoso'))).toEqual({ usernameTaken: true });
    expect(validator(new FormControl('sari.wijaya'))).toBeNull();
  });
});
