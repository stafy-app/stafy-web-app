export const teamQueryKeys = {
  roster: ['team'] as const,
  members: {
    all: ['team-members'] as const,
    month: (year: number, month: number) => ['team-members', year, month] as const,
  },
}
