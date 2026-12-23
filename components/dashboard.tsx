"use client"

import { useMemo } from 'react'
import { Clock } from 'lucide-react'
import { daysInRange, inRange, toDateKey } from '@/lib/dates'
import { useTaskStore } from '@/stores/task-store'
import StatsCards from '@/components/stats-cards'
import TimeChart from '@/components/charts/time-chart'
import CategoryChart from '@/components/charts/category-chart'
import WeeklyChart from '@/components/charts/weekly-chart'
import TaskList from '@/components/task-list'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function Dashboard() {
  const { tasks } = useTaskStore()

  const stats = useMemo(() => {
    const today = toDateKey()
    const todayTasks = tasks.filter(task => task.date === today)
    const thisWeekTasks = inRange(tasks, 'week')
    const weekDays = daysInRange('week', [])

    return {
      todayTime: todayTasks.reduce((sum, task) => sum + task.timeSpent, 0),
      weekTime: thisWeekTasks.reduce((sum, task) => sum + task.timeSpent, 0),
      totalTasks: tasks.length,
      avgDaily: thisWeekTasks.length > 0 ? Math.round(thisWeekTasks.reduce((sum, task) => sum + task.timeSpent, 0) / weekDays) : 0
    }
  }, [tasks])

  if (tasks.length === 0) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
            <Clock className="w-12 h-12 text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            No tasks yet
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Start tracking your productivity by adding your first task
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
      <StatsCards stats={stats} />
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 [&>*]:min-w-0">
        <Card>
          <CardHeader>
            <CardTitle>Daily Time Tracking</CardTitle>
          </CardHeader>
          <CardContent>
            <TimeChart />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Category Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <CategoryChart />
          </CardContent>
        </Card>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Weekly Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <WeeklyChart />
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Recent Tasks</CardTitle>
        </CardHeader>
        <CardContent>
          <TaskList />
        </CardContent>
      </Card>
    </div>
  )
}
