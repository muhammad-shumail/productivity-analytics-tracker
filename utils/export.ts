import { Task } from '@/stores/task-store'

export const exportToCSV = (tasks: Task[]) => {
  const headers = ['Task Name', 'Time Spent (minutes)', 'Time Spent (formatted)', 'Category', 'Date', 'Created At']
  
  const csvContent = [
    headers.join(','),
    ...tasks.map(task => {
      const hours = Math.floor(task.timeSpent / 60)
      const minutes = task.timeSpent % 60
      const formattedTime = `${hours}h ${minutes}m`
      
      return [
        `"${task.name.replace(/"/g, '""')}"`,
        task.timeSpent,
        `"${formattedTime}"`,
        task.category,
        task.date,
        task.createdAt
      ].join(',')
    })
  ].join('\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `productivity-tracker-${new Date().toISOString().split('T')[0]}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }
}
