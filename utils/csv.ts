import type { Task } from '@/stores/task-store'

/** Quote every cell, and stop spreadsheets from running text that looks like a formula. */
export const csvCell = (value: string | number) => {
  const text = String(value)
  const safe = /^\s*[=+\-@]|^[\t\r]/.test(text) ? `'${text}` : text
  return `"${safe.replace(/"/g, '""')}"`
}

export const toCSV = (tasks: Task[]) =>
  [
    ['Task Name', 'Time Spent (minutes)', 'Time Spent (formatted)', 'Category', 'Date', 'Created At'],
    ...tasks.map((task) => [
      task.name,
      task.timeSpent,
      `${Math.floor(task.timeSpent / 60)}h ${task.timeSpent % 60}m`,
      task.category,
      task.date,
      task.createdAt,
    ]),
  ]
    .map((row) => row.map(csvCell).join(','))
    .join('\r\n')
