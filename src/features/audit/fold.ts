/** Lower-case and strip diacritics, for accent-insensitive matching. */
export const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
