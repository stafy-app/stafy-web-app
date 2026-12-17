export const dashboardQueryKeys = {
  company: {
    all: ['company-dashboard'] as const,
    month: (year: number, month: number) => ['company-dashboard', year, month] as const,
    breakdown: (year: number, month: number) => ['company-dashboard', 'breakdown', year, month] as const,
    evolution: (year: number, month: number, months: number) =>
      ['company-dashboard', 'evolution', year, month, months] as const,
  },
}
