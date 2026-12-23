import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { daysAgo, toDateKey } from '@/lib/dates'

export interface Task {
  id: string
  name: string
  timeSpent: number // in minutes
  category: 'Work' | 'Study' | 'Exercise' | 'Personal' | 'Other'
  date: string
  createdAt: string
}

interface TaskState {
  tasks: Task[]
  seeded: boolean // sample tasks are offered once, so a cleared list stays cleared
  addTask: (task: Omit<Task, 'id' | 'createdAt'>) => void
  updateTask: (id: string, updates: Partial<Task>) => void
  deleteTask: (id: string) => void
  getTasks: () => Task[]
  getTasksByDateRange: (startDate: string, endDate: string) => Task[]
  getTasksByCategory: () => Record<string, number>
  getTotalTimeByDate: () => Record<string, number>
  initializeStore: () => void
}

// Sample data for demo, dated relative to the visitor's own day
function sampleTasks(): Task[] {
  const sample = (id: string, name: string, timeSpent: number, category: Task['category'], ago: number): Task => ({
    id,
    name,
    timeSpent,
    category,
    date: toDateKey(daysAgo(ago)),
    createdAt: new Date(Date.now() - ago * 86_400_000).toISOString(),
  })
  return [
    sample('1', 'Frontend Development', 180, 'Work', 1),
    sample('2', 'React Tutorial', 120, 'Study', 2),
    sample('3', 'Morning Workout', 60, 'Exercise', 0),
    sample('4', 'Code Review', 90, 'Work', 0),
    sample('5', 'Reading', 45, 'Personal', 3),
  ]
}

export const useTaskStore = create<TaskState>()(
  persist(
    (set, get) => ({
      tasks: [],
      seeded: false,
      
      addTask: (taskData) => {
        const newTask: Task = {
          ...taskData,
          id: Date.now().toString(),
          createdAt: new Date().toISOString()
        }
        set((state) => ({
          tasks: [...state.tasks, newTask]
        }))
      },
      
      updateTask: (id, updates) => {
        set((state) => ({
          tasks: state.tasks.map(task => 
            task.id === id ? { ...task, ...updates } : task
          )
        }))
      },
      
      deleteTask: (id) => {
        set((state) => ({
          tasks: state.tasks.filter(task => task.id !== id)
        }))
      },
      
      getTasks: () => get().tasks,
      
      getTasksByDateRange: (startDate, endDate) => {
        return get().tasks.filter(task => 
          task.date >= startDate && task.date <= endDate
        )
      },
      
      getTasksByCategory: () => {
        const tasks = get().tasks
        return tasks.reduce((acc, task) => {
          acc[task.category] = (acc[task.category] || 0) + task.timeSpent
          return acc
        }, {} as Record<string, number>)
      },
      
      getTotalTimeByDate: () => {
        const tasks = get().tasks
        return tasks.reduce((acc, task) => {
          acc[task.date] = (acc[task.date] || 0) + task.timeSpent
          return acc
        }, {} as Record<string, number>)
      },
      
      initializeStore: () => {
        const { tasks, seeded } = get()
        if (!seeded) set({ seeded: true, tasks: tasks.length === 0 ? sampleTasks() : tasks })
      }
    }),
    {
      name: 'productivity-tasks'
    }
  )
)
