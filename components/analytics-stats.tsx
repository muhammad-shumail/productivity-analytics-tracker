"use client"

import { useMemo } from 'react'
import { Clock, Target, TrendingUp, Calendar, Award, Zap } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Task } from '@/stores/task-store'

interface AnalyticsStatsProps {
  tasks: Task[]
  timeRange: string
}

export default function AnalyticsStats({ tasks, timeRange }: AnalyticsStatsProps) {
  const stats = useMemo(() => {
    const totalTime = tasks.reduce((sum, task) => sum + task.timeSpent, 0)
    const totalTasks = tasks.length
    
    // Calculate average time per task
    const avgTimePerTask = totalTasks > 0 ? totalTime / totalTasks : 0
    
    // Calculate most productive category
    const categoryTimes = tasks.reduce((acc, task) => {
      acc[task.category] = (acc[task.category] || 0) + task.timeSpent
      return acc
    }, {} as Record<string, number>)
    
    const mostProductiveCategory = Object.entries(categoryTimes)
      .sort(([,a], [,b]) => b - a)[0]?.[0] || 'None'
    
    // Calculate daily average based on time range
    let days = 1
    switch (timeRange) {
      case 'week':
        days = 7
        break
      case 'month':
        days = 30
        break
      case 'quarter':
        days = 90
        break
      case 'year':
        days = 365
        break
    }
    
    const dailyAverage = totalTime / days
    
    // Calculate productivity score (arbitrary metric)
    const productivityScore = Math.min(100, Math.round((totalTime / (days * 60)) * 100)) // Based on 1 hour per day target
    
    return {
      totalTime,
      totalTasks,
      avgTimePerTask,
      mostProductiveCategory,
      dailyAverage,
      productivityScore
    }
  }, [tasks, timeRange])

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60)
    const mins = Math.round(minutes % 60)
    if (hours > 0) {
      return `${hours}h ${mins}m`
    }
    return `${mins}m`
  }

  const cards = [
    {
      title: 'Total Time',
      value: formatTime(stats.totalTime),
      icon: Clock,
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-50 dark:bg-blue-900/20'
    },
    {
      title: 'Total Tasks',
      value: stats.totalTasks.toString(),
      icon: Target,
      color: 'text-green-600 dark:text-green-400',
      bgColor: 'bg-green-50 dark:bg-green-900/20'
    },
    {
      title: 'Daily Average',
      value: formatTime(stats.dailyAverage),
      icon: Calendar,
      color: 'text-purple-600 dark:text-purple-400',
      bgColor: 'bg-purple-50 dark:bg-purple-900/20'
    },
    {
      title: 'Avg per Task',
      value: formatTime(stats.avgTimePerTask),
      icon: TrendingUp,
      color: 'text-orange-600 dark:text-orange-400',
      bgColor: 'bg-orange-50 dark:bg-orange-900/20'
    },
    {
      title: 'Top Category',
      value: stats.mostProductiveCategory,
      icon: Award,
      color: 'text-pink-600 dark:text-pink-400',
      bgColor: 'bg-pink-50 dark:bg-pink-900/20'
    },
    {
      title: 'Productivity Score',
      value: `${stats.productivityScore}%`,
      icon: Zap,
      color: 'text-indigo-600 dark:text-indigo-400',
      bgColor: 'bg-indigo-50 dark:bg-indigo-900/20'
    }
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {cards.map((card, index) => {
        const Icon = card.icon
        return (
          <Card key={index} className="transition-all duration-200 hover:shadow-md">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    {card.title}
                  </p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {card.value}
                  </p>
                </div>
                <div className={`p-3 rounded-full ${card.bgColor}`}>
                  <Icon className={`w-6 h-6 ${card.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
