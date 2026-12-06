const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function ordinal(day: number): string {
  if ([11, 12, 13].includes(day % 100)) return 'th'
  return ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[day % 10] ?? 'th'
}

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()

/** "3:45 PM", "Yesterday, 3:45 PM", "5th Mar, 3:45 PM", "5th Mar 2024, 3:45 PM". */
export function formatRelative(date: Date, now: Date = new Date()): string {
  if (Number.isNaN(date.getTime())) return ''
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1)
  let prefix = ''
  if (sameDay(date, now)) {
    prefix = ''
  } else if (sameDay(date, yesterday)) {
    prefix = 'Yesterday, '
  } else {
    const day = `${date.getDate()}${ordinal(date.getDate())} ${MONTHS[date.getMonth()]}`
    prefix = date.getFullYear() === now.getFullYear() ? `${day}, ` : `${day} ${date.getFullYear()}, `
  }
  const time = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(date)
  return `${prefix}${time}`
}

export function formatIsoRelative(iso: string): string {
  return formatRelative(new Date(iso)) || iso
}

/** YYYY-MM-DD in local time, for file names. */
export function isoDay(date: Date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`
}
