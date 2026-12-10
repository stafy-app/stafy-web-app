export const dashboardQueryKeys = {
  company: {
    all: ['company-dashboard'] as const,
    month: (year: number, month: number) => ['company-dashboard', year, month] as const,
  },
}
