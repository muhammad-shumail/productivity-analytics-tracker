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
import { useTaskStore, Task } from '@/stores/task-store'
import { Range, series } from '@/lib/dates'
import { useThemeStore } from '@/stores/theme-store'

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

interface TimeChartProps {
  tasks?: Task[]
  timeRange?: Range
}

export default function TimeChart({ tasks: propTasks, timeRange = 'last7' }: TimeChartProps) {
  const { tasks: storeTasks } = useTaskStore()
  const { isDark } = useThemeStore()
  const [hoveredPoint, setHoveredPoint] = useState<number | null>(null)
  const chartRef = useRef<any>(null)

  const tasks = propTasks || storeTasks

  // Stable base configuration
  const chartConfig = useMemo(() => {
    const { labels, minutes } = series(tasks, timeRange)
    return { labels, data: minutes }
  }, [tasks, timeRange])

  // Stable options
  const options = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      intersect: false,
      mode: 'index' as const,
    },
    plugins: {
      legend: {
        display: true,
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
            return `${context[0].label}`
          },
          label: (context: any) => {
            const minutes = context.parsed.y
            const hours = Math.floor(minutes / 60)
            const mins = minutes % 60
            return `⏱️ ${hours}h ${mins}m`
          },
          afterLabel: (context: any) => {
            const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0)
            const percentage = total > 0 ? ((context.parsed.y / total) * 100).toFixed(1) : '0'
            return `📊 ${percentage}% of total time`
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
        beginAtZero: true,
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
            if (hours > 0) {
              return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`
            }
            return `${mins}m`
          }
        },
        border: {
          display: false
        }
      }
    },
    onHover: (event: any, elements: any[]) => {
      if (elements.length > 0) {
        const newIndex = elements[0].index
        setHoveredPoint(prev => prev !== newIndex ? newIndex : prev)
      } else {
        setHoveredPoint(prev => prev !== null ? null : prev)
      }
    },
    animation: {
      duration: 1000,
      easing: 'easeInOutQuart' as const
    }
  }), [isDark])

  // Apply hover effects
  const chartData = useMemo(() => {
    // Create gradient
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    const gradient = ctx?.createLinearGradient(0, 0, 0, 400)
    if (gradient) {
      gradient.addColorStop(0, 'rgba(59, 130, 246, 0.3)')
      gradient.addColorStop(0.5, 'rgba(59, 130, 246, 0.1)')
      gradient.addColorStop(1, 'rgba(59, 130, 246, 0.05)')
    }

    return {
      labels: chartConfig.labels,
      datasets: [
        {
          label: 'Time Spent',
          data: chartConfig.data,
          borderColor: '#3B82F6',
          backgroundColor: gradient || 'rgba(59, 130, 246, 0.1)',
          fill: true,
          tension: 0.4,
          pointBackgroundColor: chartConfig.data.map((_, index) => 
            hoveredPoint === index ? '#1D4ED8' : '#3B82F6'
          ),
          pointBorderColor: '#ffffff',
          pointBorderWidth: 2,
          pointRadius: chartConfig.data.map((_, index) => hoveredPoint === index ? 8 : 5),
          pointHoverRadius: 10,
          pointHoverBorderWidth: 3,
          borderWidth: 3,
        }
      ]
    }
  }, [chartConfig, hoveredPoint])

  return (
    <div className="relative">
      <div className="h-80">
        <Line ref={chartRef} data={chartData} options={options} />
      </div>
      {hoveredPoint !== null && (
        <div className="absolute top-4 right-4 bg-white dark:bg-gray-800 p-3 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
          <div className="text-sm font-medium text-gray-900 dark:text-white">
            Quick Stats
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
            Point {hoveredPoint + 1} selected
          </div>
        </div>
      )}
    </div>
  )
}
