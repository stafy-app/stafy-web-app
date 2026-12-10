export const reportQueryKeys = {
  employee: {
    all: ['employee-report'] as const,
    employee: (employeeId: number) => ['employee-report', employeeId] as const,
    month: (employeeId: number, year: number, month: number) =>
      ['employee-report', employeeId, year, month] as const,
  },
}
