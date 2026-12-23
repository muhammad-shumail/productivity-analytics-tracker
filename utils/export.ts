import { Task } from '@/stores/task-store'
import { toDateKey } from '@/lib/dates'
import { toCSV } from '@/utils/csv'

export const exportToCSV = (tasks: Task[]) => {
  // The byte-order mark makes Excel read the file as UTF-8
  const blob = new Blob(['\uFEFF', toCSV(tasks)], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `productivity-tracker-${toDateKey()}.csv`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
