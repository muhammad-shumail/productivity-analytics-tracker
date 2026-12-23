"use client"

import { useState } from 'react'
import { Edit, Trash2, Clock } from 'lucide-react'
import { parseDateKey } from '@/lib/dates'
import { useTaskStore, Task } from '@/stores/task-store'
import { Button } from '@/components/ui/button'
import TaskForm from '@/components/task-form'
import ConfirmDialog from '@/components/confirm-dialog'

interface TaskListProps {
  tasks?: Task[]
}

export default function TaskList({ tasks: propTasks }: TaskListProps) {
  const { tasks: storeTasks, deleteTask } = useTaskStore()
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [deletingTaskId, setDeletingTaskId] = useState<string | null>(null)

  // Use provided tasks or fall back to store tasks (for backward compatibility)
  const tasks = propTasks || storeTasks

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return `${hours}h ${mins}m`
  }

  const formatDate = (dateString: string) => {
    return parseDateKey(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }

  const getCategoryColor = (category: string) => {
    const colors = {
      Work: 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400',
      Study: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400',
      Exercise: 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400',
      Personal: 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400',
      Other: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
    }
    return colors[category as keyof typeof colors] || colors.Other
  }

  const displayTasks = propTasks ? tasks : [...tasks]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 10)

  if (displayTasks.length === 0) {
    return (
      <div className="text-center py-8">
        <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600 dark:text-gray-400">No tasks found</p>
      </div>
    )
  }

  return (
    <>
      <div className="space-y-3">
        {displayTasks.map((task) => (
          <div
            key={task.id}
            className="flex items-center justify-between gap-2 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg transition-colors duration-200"
          >
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <h3 className="min-w-0 break-words font-medium text-gray-900 dark:text-white">
                  {task.name}
                </h3>
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${getCategoryColor(task.category)}`}>
                  {task.category}
                </span>
              </div>
              <div className="flex items-center space-x-4 mt-1 text-sm text-gray-600 dark:text-gray-400">
                <span>{formatTime(task.timeSpent)}</span>
                <span>•</span>
                <span>{formatDate(task.date)}</span>
              </div>
            </div>
            
            <div className="flex shrink-0 items-center gap-1">
              <Button
                onClick={() => setEditingTask(task)}
                variant="ghost"
                size="sm"
                aria-label={`Edit ${task.name}`}
              >
                <Edit className="w-4 h-4" />
              </Button>
              <Button
                onClick={() => setDeletingTaskId(task.id)}
                variant="ghost"
                size="sm"
                aria-label={`Delete ${task.name}`}
                className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
      
      {editingTask && (
        <TaskForm
          task={editingTask}
          onClose={() => setEditingTask(null)}
        />
      )}
      
      {deletingTaskId && (
        <ConfirmDialog
          title="Delete Task"
          message="Are you sure you want to delete this task? This action cannot be undone."
          onConfirm={() => {
            deleteTask(deletingTaskId)
            setDeletingTaskId(null)
          }}
          onCancel={() => setDeletingTaskId(null)}
        />
      )}
    </>
  )
}
