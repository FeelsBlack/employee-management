import { EMPLOYEE_GROUPS, EMPLOYEE_STATUSES, Employee } from './employee.model';

const FIRST_NAMES = [
  'Budi',
  'Siti',
  'Andi',
  'Rina',
  'Dimas',
  'Nadia',
  'Hendra',
  'Dewi',
  'Fajar',
  'Putri',
  'Rizky',
  'Ayu',
  'Bagas',
  'Lestari',
  'Galih',
  'Intan',
  'Yoga',
  'Maya',
  'Teguh',
  'Wulan',
  'Arif',
  'Citra',
  'Ilham',
  'Ratna',
];

const LAST_NAMES = [
  'Santoso',
  'Rahmawati',
  'Pratama',
  'Kusuma',
  'Wijaya',
  'Saputra',
  'Hidayat',
  'Permata',
  'Nugroho',
  'Puspita',
  'Setiawan',
  'Anggraini',
  'Kurniawan',
  'Mulyani',
  'Gunawan',
  'Sari',
  'Ramadhan',
  'Utami',
  'Mahendra',
  'Wulandari',
];

const SALARY_STEPS = [
  6_500_000, 7_750_000, 8_500_000.5, 9_250_000, 10_500_000, 11_800_000.75, 12_500_000, 14_000_000,
  15_750_000.25, 17_500_000, 19_200_000, 21_500_000, 24_000_000.5, 27_500_000, 31_000_000,
  35_500_000,
];

function padTwo(value: number): string {
  return String(value).padStart(2, '0');
}

// Deterministic 120-record seed so sorting, filtering, and pagination stay consistent across reloads
export function createSeedEmployees(count = 120): Employee[] {
  const result: Employee[] = [];
  const usedUsernames = new Set<string>();

  for (let i = 0; i < count; i++) {
    const firstName = FIRST_NAMES[i % FIRST_NAMES.length];
    const lastName = LAST_NAMES[(Math.floor(i / FIRST_NAMES.length) * 3 + i) % LAST_NAMES.length];

    const baseUsername = `${firstName}.${lastName}`.toLowerCase();
    let username = baseUsername;
    let suffix = 2;
    while (usedUsernames.has(username)) {
      username = `${baseUsername}${suffix}`;
      suffix++;
    }
    usedUsernames.add(username);

    const birthYear = 1979 + ((i * 7) % 23); // 1979..2001
    const birthMonth = padTwo(((i * 5) % 12) + 1);
    const birthDay = padTwo(((i * 11) % 28) + 1);
    const birthHour = padTwo(7 + (i % 10));
    const birthMinute = padTwo((i * 15) % 60);

    const descMonth = padTwo(((i * 3) % 10) + 1);
    const descDay = padTwo(((i * 9) % 27) + 1);
    const descHour = padTwo(8 + (i % 9));
    const descMinute = padTwo((i * 10) % 60);

    // Weighted status distribution: mostly Active, plus Probation, On Leave, and Inactive
    const statusBucket = i % 10;
    const status =
      statusBucket < 6
        ? EMPLOYEE_STATUSES[0]
        : statusBucket < 8
          ? EMPLOYEE_STATUSES[1]
          : statusBucket === 8
            ? EMPLOYEE_STATUSES[2]
            : EMPLOYEE_STATUSES[3];

    result.push({
      username,
      firstName,
      lastName,
      email: `${username}@acmecorp.example`,
      birthDate: `${birthYear}-${birthMonth}-${birthDay}T${birthHour}:${birthMinute}:00`,
      basicSalary: SALARY_STEPS[(i * 3 + Math.floor(i / 10)) % SALARY_STEPS.length],
      status,
      group: EMPLOYEE_GROUPS[i % EMPLOYEE_GROUPS.length],
      description: `2026-${descMonth}-${descDay}T${descHour}:${descMinute}:00`,
    });
  }

  return result;
}
