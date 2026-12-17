export const employeeProfileQueryKeys = {
  summary: {
    all: ['employee-summary'] as const,
    employee: (employeeId: number) => ['employee-summary', employeeId] as const,
    month: (employeeId: number, year: number, month: number) =>
      ['employee-summary', employeeId, year, month] as const,
  },
  timeEntries: {
    all: ['employee-time-entries'] as const,
    employee: (employeeId: number) => ['employee-time-entries', employeeId] as const,
    month: (employeeId: number, year: number, month: number, activityId?: number) =>
      ['employee-time-entries', employeeId, year, month, activityId ?? null] as const,
  },
  rates: {
    all: ['employee-rates'] as const,
    employee: (employeeId: number) => ['employee-rates', employeeId] as const,
    month: (employeeId: number, year: number, month: number) =>
      ['employee-rates', employeeId, year, month] as const,
  },
  monthlyHistory: {
    all: ['employee-monthly-history'] as const,
    employee: (employeeId: number) => ['employee-monthly-history', employeeId] as const,
    window: (employeeId: number, months: number) => ['employee-monthly-history', employeeId, months] as const,
  },
}
