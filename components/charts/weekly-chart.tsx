"use client"

import { useMemo, useState, useCallback, useRef } from 'react'
import { Bar } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js'
import { useTaskStore, Task } from '@/stores/task-store'
import { daysAgo, parseDateKey, toDateKey } from '@/lib/dates'
import { useThemeStore } from '@/stores/theme-store'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
)

interface WeeklyChartProps {
  tasks?: Task[]
}

export default function WeeklyChart({ tasks: propTasks }: WeeklyChartProps) {
  const { tasks: storeTasks } = useTaskStore()
  const { isDark } = useThemeStore()
  const [hoveredBar, setHoveredBar] = useState<{datasetIndex: number, index: number} | null>(null)
  const chartRef = useRef<any>(null)

  const tasks = propTasks || storeTasks

  // Stable base data that doesn't change with hover
  const chartConfig = useMemo(() => {
    const categories = ['Work', 'Study', 'Exercise', 'Personal', 'Other']
    const colors = [
      '#3B82F6', // Blue
      '#10B981', // Green
      '#F59E0B', // Orange
      '#8B5CF6', // Purple
      '#EF4444'  // Red
    ]

    const last7Days = Array.from({ length: 7 }, (_, i) => {
      return toDateKey(daysAgo(6 - i))
    })

    const datasets = categories.map((category, categoryIndex) => {
      const data = last7Days.map((date) => {
        const dayTasks = tasks.filter(task => task.date === date && task.category === category)
        return dayTasks.reduce((sum, task) => sum + task.timeSpent, 0)
      })

      return {
        label: category,
        data,
        backgroundColor: colors[categoryIndex],
        borderColor: colors[categoryIndex],
        borderWidth: 2,
        borderRadius: 6,
        borderSkipped: false,
        maxBarThickness: 40,
        categoryPercentage: 0.8,
        barPercentage: 0.9,
      }
    })

    const labels = last7Days.map(date => 
      parseDateKey(date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
    )

    return { labels, datasets, last7Days, colors }
  }, [tasks])

  // Stable options that don't recreate on hover
  const options = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      intersect: false,
      mode: 'index' as const,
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
            const minutes = context.parsed.y
            const hours = Math.floor(minutes / 60)
            const mins = minutes % 60
            return `${context.dataset.label}: ${hours}h ${mins}m`
          },
          afterBody: (context: any) => {
            const total = context.reduce((sum: number, item: any) => sum + item.parsed.y, 0)
            const totalHours = Math.floor(total / 60)
            const totalMins = total % 60
            return [`📊 Total: ${totalHours}h ${totalMins}m`]
          }
        }
      }
    },
    scales: {
      x: {
        stacked: true,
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
        stacked: true,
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
            if (hours === 0) return `${mins}m`
            return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`
          }
        },
        border: {
          display: false
        }
      }
    },
    onHover: (event: any, elements: any[]) => {
      if (elements.length > 0) {
        const element = elements[0]
        const newHover = {
          datasetIndex: element.datasetIndex,
          index: element.index
        }
        setHoveredBar(prev => {
          if (!prev || prev.datasetIndex !== newHover.datasetIndex || prev.index !== newHover.index) {
            return newHover
          }
          return prev
        })
      } else {
        setHoveredBar(prev => prev ? null : prev)
      }
    },
    animation: {
      duration: 1000,
      easing: 'easeInOutQuart' as const
    }
  }), [isDark])

  // Apply hover effects without recreating the entire data structure
  const chartData = useMemo(() => {
    if (!hoveredBar) {
      return chartConfig
    }

    const hoverColors = [
      '#1D4ED8', // Darker Blue
      '#059669', // Darker Green
      '#D97706', // Darker Orange
      '#7C3AED', // Darker Purple
      '#DC2626'  // Darker Red
    ]

    return {
      ...chartConfig,
      datasets: chartConfig.datasets.map((dataset, datasetIndex) => ({
        ...dataset,
        backgroundColor: dataset.data.map((_, dayIndex) => 
          hoveredBar.datasetIndex === datasetIndex && hoveredBar.index === dayIndex
            ? hoverColors[datasetIndex]
            : chartConfig.colors[datasetIndex]
        ),
      }))
    }
  }, [chartConfig, hoveredBar])

  // Calculate daily totals for summary
  const dailyTotals = useMemo(() => {
    return chartConfig.last7Days.map(date => {
      const dayTasks = tasks.filter(task => task.date === date)
      const total = dayTasks.reduce((sum, task) => sum + task.timeSpent, 0)
      const hours = Math.floor(total / 60)
      const mins = total % 60
      return {
        date: parseDateKey(date).toLocaleDateString('en-US', { weekday: 'short' }),
        total: `${hours}h ${mins}m`,
        taskCount: dayTasks.length
      }
    })
  }, [chartConfig.last7Days, tasks])

  return (
    <div className="space-y-4">
      <div className="h-96">
        <Bar ref={chartRef} data={chartData} options={options} />
      </div>
      
      {/* Daily Summary */}
      <div className="grid grid-cols-7 gap-2">
        {dailyTotals.map((day, index) => (
          <div
            key={`${day.date}-${index}`}
            className={`p-2 rounded-lg text-center transition-all duration-200 ${
              hoveredBar?.index === index
                ? 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700'
                : 'bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600'
            }`}
          >
            <div className="text-xs font-medium text-gray-900 dark:text-white">
              {day.date}
            </div>
            <div className="text-xs text-blue-600 dark:text-blue-400 font-semibold">
              {day.total}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">
              {day.taskCount} tasks
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
