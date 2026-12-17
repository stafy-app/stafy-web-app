/** "Bună dimineața, Ana" before noon, "Bună ziua" until 18:00, "Bună seara" after; plain "Acasă" while the name is unknown. */
export function greeting(firstName?: string | null, now = new Date()): string {
  if (!firstName) return 'Acasă'
  const h = now.getHours()
  return `${h < 12 ? 'Bună dimineața' : h < 18 ? 'Bună ziua' : 'Bună seara'}, ${firstName}`
}
