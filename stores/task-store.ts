import { create } from 'zustand'
import { persist } from 'zustand/middleware'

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
  addTask: (task: Omit<Task, 'id' | 'createdAt'>) => void
  updateTask: (id: string, updates: Partial<Task>) => void
  deleteTask: (id: string) => void
  getTasks: () => Task[]
  getTasksByDateRange: (startDate: string, endDate: string) => Task[]
  getTasksByCategory: () => Record<string, number>
  getTotalTimeByDate: () => Record<string, number>
  initializeStore: () => void
}

// Sample data for demo
const sampleTasks: Task[] = [
  {
    id: '1',
    name: 'Frontend Development',
    timeSpent: 180,
    category: 'Work',
    date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
    createdAt: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: '2',
    name: 'React Tutorial',
    timeSpent: 120,
    category: 'Study',
    date: new Date(Date.now() - 172800000).toISOString().split('T')[0],
    createdAt: new Date(Date.now() - 172800000).toISOString()
  },
  {
    id: '3',
    name: 'Morning Workout',
    timeSpent: 60,
    category: 'Exercise',
    date: new Date().toISOString().split('T')[0],
    createdAt: new Date().toISOString()
  },
  {
    id: '4',
    name: 'Code Review',
    timeSpent: 90,
    category: 'Work',
    date: new Date().toISOString().split('T')[0],
    createdAt: new Date().toISOString()
  },
  {
    id: '5',
    name: 'Reading',
    timeSpent: 45,
    category: 'Personal',
    date: new Date(Date.now() - 259200000).toISOString().split('T')[0],
    createdAt: new Date(Date.now() - 259200000).toISOString()
  }
]

export const useTaskStore = create<TaskState>()(
  persist(
    (set, get) => ({
      tasks: [],
      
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
        const currentTasks = get().tasks
        if (currentTasks.length === 0) {
          set({ tasks: sampleTasks })
        }
      }
    }),
    {
      name: 'productivity-tasks'
    }
  )
)
