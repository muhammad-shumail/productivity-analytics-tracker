"use client"

import { useMemo, useState, useRef } from 'react'
import { Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js'
import { useThemeStore } from '@/stores/theme-store'
import { Task } from '@/stores/task-store'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

interface ProductivityChartProps {
  tasks: Task[]
  timeRange: string
}

export default function ProductivityChart({ tasks, timeRange }: ProductivityChartProps) {
  const { isDark } = useThemeStore()
  const [activeDataset, setActiveDataset] = useState<number | null>(null)
  const chartRef = useRef<any>(null)

  // Stable base configuration
  const chartConfig = useMemo(() => {
    let days = 7
    let dateFormat: Intl.DateTimeFormatOptions = { weekday: 'short', month: 'short', day: 'numeric' }
    
    switch (timeRange) {
      case 'month':
        days = 30
        dateFormat = { day: 'numeric', month: 'short' }
        break
      case 'quarter':
        days = 90
        dateFormat = { month: 'short', day: 'numeric' }
        break
      case 'year':
        days = 365
        dateFormat = { month: 'short' }
        break
    }

    const dateArray = Array.from({ length: Math.min(days, 30) }, (_, i) => {
      const date = new Date()
      date.setDate(date.getDate() - (Math.min(days, 30) - 1 - i))
      return date.toISOString().split('T')[0]
    })

    const timeByDate = tasks.reduce((acc, task) => {
      acc[task.date] = (acc[task.date] || 0) + task.timeSpent
      return acc
    }, {} as Record<string, number>)

    const taskCountByDate = tasks.reduce((acc, task) => {
      acc[task.date] = (acc[task.date] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    const timeData = dateArray.map(date => timeByDate[date] || 0)
    const taskData = dateArray.map(date => taskCountByDate[date] || 0)
    const labels = dateArray.map(date => 
      new Date(date).toLocaleDateString('en-US', dateFormat)
    )

    return { labels, timeData, taskData }
  }, [tasks, timeRange])

  // Stable options
  const options = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: isDark ? '#ffffff' : '#111827',
          usePointStyle: true,
          pointStyle: 'circle',
          padding: 20,
          font: {
            size: 12,
            weight: 500
          }
        },
        onHover: (event: any, legendItem: any) => {
          const newIndex = legendItem.datasetIndex
          setActiveDataset(prev => prev !== newIndex ? newIndex : prev)
        },
        onLeave: () => {
          setActiveDataset(prev => prev !== null ? null : prev)
        }
      },
      tooltip: {
        enabled: true,
        backgroundColor: isDark ? 'rgba(17, 24, 39, 0.95)' : 'rgba(255, 255, 255, 0.95)',
        titleColor: isDark ? '#ffffff' : '#111827',
        bodyColor: isDark ? '#ffffff' : '#111827',
        borderColor: isDark ? '#374151' : '#E5E7EB',
        borderWidth: 1,
        cornerRadius: 8,
        padding: 12,
        displayColors: true,
        titleFont: {
          size: 14,
          weight: 'bold' as const
        },
        bodyFont: {
          size: 13
        },
        callbacks: {
          title: (context: any) => {
            return `📅 ${context[0].label}`
          },
          label: (context: any) => {
            if (context.datasetIndex === 0) {
              const minutes = context.parsed.y
              const hours = Math.floor(minutes / 60)
              const mins = minutes % 60
              return `⏱️ Time: ${hours}h ${mins}m`
            } else {
              return `📝 Tasks: ${context.parsed.y}`
            }
          },
          afterBody: (context: any) => {
            const timeValue = context.find((c: any) => c.datasetIndex === 0)?.parsed.y || 0
            const taskValue = context.find((c: any) => c.datasetIndex === 1)?.parsed.y || 0
            
            if (taskValue > 0) {
              const avgTimePerTask = timeValue / taskValue
              const avgHours = Math.floor(avgTimePerTask / 60)
              const avgMins = Math.round(avgTimePerTask % 60)
              return [`📊 Avg per task: ${avgHours}h ${avgMins}m`]
            }
            return []
          }
        }
      }
    },
    scales: {
      x: {
        grid: {
          color: isDark ? 'rgba(55, 65, 81, 0.3)' : 'rgba(243, 244, 246, 0.8)',
          drawBorder: false,
        },
        ticks: {
          color: isDark ? '#9CA3AF' : '#6B7280',
          font: {
            size: 11,
            weight: 500
          },
          maxRotation: 45,
          padding: 10
        },
        border: {
          display: false
        }
      },
      y: {
        type: 'linear' as const,
        display: true,
        position: 'left' as const,
        grid: {
          color: isDark ? 'rgba(55, 65, 81, 0.3)' : 'rgba(243, 244, 246, 0.8)',
          drawBorder: false,
        },
        ticks: {
          color: isDark ? '#9CA3AF' : '#6B7280',
          font: {
            size: 11,
            weight: 500
          },
          padding: 10,
          callback: (value: any) => {
            const hours = Math.floor(value / 60)
            const mins = value % 60
            return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`
          }
        },
        border: {
          display: false
        }
      },
      y1: {
        type: 'linear' as const,
        display: true,
        position: 'right' as const,
        grid: {
          drawOnChartArea: false,
        },
        ticks: {
          color: isDark ? '#9CA3AF' : '#6B7280',
          font: {
            size: 11,
            weight: 500
          },
          padding: 10
        },
        border: {
          display: false
        }
      },
    },
    animation: {
      duration: 1000,
      easing: 'easeInOutQuart' as const
    }
  }), [isDark])

  // Apply hover effects
  const chartData = useMemo(() => {
    // Create gradients
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    
    const timeGradient = ctx?.createLinearGradient(0, 0, 0, 400)
    if (timeGradient) {
      timeGradient.addColorStop(0, 'rgba(59, 130, 246, 0.3)')
      timeGradient.addColorStop(1, 'rgba(59, 130, 246, 0.05)')
    }

    const taskGradient = ctx?.createLinearGradient(0, 0, 0, 400)
    if (taskGradient) {
      taskGradient.addColorStop(0, 'rgba(16, 185, 129, 0.3)')
      taskGradient.addColorStop(1, 'rgba(16, 185, 129, 0.05)')
    }

    return {
      labels: chartConfig.labels,
      datasets: [
        {
          label: 'Time Spent (minutes)',
          data: chartConfig.timeData,
          borderColor: '#3B82F6',
          backgroundColor: timeGradient || 'rgba(59, 130, 246, 0.1)',
          fill: true,
          tension: 0.4,
          yAxisID: 'y',
          pointRadius: chartConfig.timeData.map(() => activeDataset === 0 ? 6 : 4),
          pointHoverRadius: 8,
          borderWidth: activeDataset === 0 ? 4 : 3,
          pointBackgroundColor: '#3B82F6',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 2,
        },
        {
          label: 'Tasks Completed',
          data: chartConfig.taskData,
          borderColor: '#10B981',
          backgroundColor: taskGradient || 'rgba(16, 185, 129, 0.1)',
          fill: true,
          tension: 0.4,
          yAxisID: 'y1',
          pointRadius: chartConfig.taskData.map(() => activeDataset === 1 ? 6 : 4),
          pointHoverRadius: 8,
          borderWidth: activeDataset === 1 ? 4 : 3,
          pointBackgroundColor: '#10B981',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 2,
        }
      ]
    }
  }, [chartConfig, activeDataset])

  return (
    <div className="space-y-4">
      <div className="h-96">
        <Line ref={chartRef} data={chartData} options={options} />
      </div>
      
      {/* Productivity Insights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-700">
          <div className="text-sm font-medium text-blue-900 dark:text-blue-300">
            Total Time Tracked
          </div>
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {(() => {
              const total = chartConfig.timeData.reduce((sum, value) => sum + value, 0)
              const hours = Math.floor(total / 60)
              const mins = total % 60
              return `${hours}h ${mins}m`
            })()}
          </div>
        </div>
        
        <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg border border-green-200 dark:border-green-700">
          <div className="text-sm font-medium text-green-900 dark:text-green-300">
            Tasks Completed
          </div>
          <div className="text-2xl font-bold text-green-600 dark:text-green-400">
            {chartConfig.taskData.reduce((sum, value) => sum + value, 0)}
          </div>
        </div>
        
        <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg border border-purple-200 dark:border-purple-700">
          <div className="text-sm font-medium text-purple-900 dark:text-purple-300">
            Avg Time/Task
          </div>
          <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
            {(() => {
              const totalTime = chartConfig.timeData.reduce((sum, value) => sum + value, 0)
              const totalTasks = chartConfig.taskData.reduce((sum, value) => sum + value, 0)
              if (totalTasks === 0) return '0m'
              const avgTime = totalTime / totalTasks
              const hours = Math.floor(avgTime / 60)
              const mins = Math.round(avgTime % 60)
              return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`
            })()}
          </div>
        </div>
      </div>
    </div>
  )
}
