/** Checks what the task form holds and returns the minutes to save, or what is wrong. */
export function validateTask(name: string, hours: string, minutes: string): { minutes: number } | { error: string } {
  if (!name.trim()) return { error: 'Enter a task name.' }
  const h = Number(hours || 0)
  const m = Number(minutes || 0)
  if (!Number.isInteger(h) || h < 0 || h > 24) return { error: 'Hours must be a whole number from 0 to 24.' }
  if (!Number.isInteger(m) || m < 0 || m > 59) return { error: 'Minutes must be a whole number from 0 to 59.' }
  const total = h * 60 + m
  if (total === 0) return { error: 'Enter the time spent.' }
  if (total > 24 * 60) return { error: 'A task cannot be longer than 24 hours.' }
  return { minutes: total }
}
