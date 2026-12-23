"use client"

import { useMemo, useState, useRef } from 'react'
import { Doughnut } from 'react-chartjs-2'
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js'
import { useTaskStore, Task } from '@/stores/task-store'
import { useThemeStore } from '@/stores/theme-store'

ChartJS.register(ArcElement, Tooltip, Legend)

interface CategoryChartProps {
  tasks?: Task[]
}

export default function CategoryChart({ tasks: propTasks }: CategoryChartProps) {
  const { tasks: storeTasks } = useTaskStore()
  const { isDark } = useThemeStore()
  const [selectedSegment, setSelectedSegment] = useState<number | null>(null)
  const chartRef = useRef<any>(null)

  const tasks = propTasks || storeTasks

  // Stable base configuration
  const chartConfig = useMemo(() => {
    const categoryData = tasks.reduce((acc, task) => {
      acc[task.category] = (acc[task.category] || 0) + task.timeSpent
      return acc
    }, {} as Record<string, number>)

    const labels = Object.keys(categoryData)
    const data = Object.values(categoryData)
    const total = data.reduce((sum, value) => sum + value, 0)

    const colors = [
      '#3B82F6', // Blue
      '#10B981', // Green
      '#F59E0B', // Orange
      '#8B5CF6', // Purple
      '#EF4444', // Red
      '#6B7280'  // Gray
    ]

    return { labels, data, total, colors }
  }, [tasks])

  // Stable options
  const options = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false, // the cards below are the legend
        labels: {
          color: isDark ? '#ffffff' : '#111827',
          padding: 20,
          usePointStyle: true,
          pointStyle: 'circle',
          font: {
            size: 12,
            weight: 500
          },
          generateLabels: (chart: any) => {
            const data = chart.data
            return data.labels.map((label: string, index: number) => {
              const value = data.datasets[0].data[index]
              const percentage = ((value / chartConfig.total) * 100).toFixed(1)
              
              return {
                text: `${label} (${percentage}%)`,
                fillStyle: chartConfig.colors[index],
                strokeStyle: isDark ? '#374151' : '#ffffff',
                lineWidth: 3,
                hidden: false,
                index,
                pointStyle: 'circle'
              }
            })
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
            return `📂 ${context[0].label}`
          },
          label: (context: any) => {
            const minutes = context.parsed
            const hours = Math.floor(minutes / 60)
            const mins = minutes % 60
            const percentage = ((minutes / chartConfig.total) * 100).toFixed(1)
            return [
              `⏱️ ${hours}h ${mins}m`,
              `📊 ${percentage}% of total time`
            ]
          },
          afterLabel: (context: any) => {
            const taskCount = tasks.filter(task => task.category === context.label).length
            return `📝 ${taskCount} tasks`
          }
        }
      }
    },
    onHover: (event: any, elements: any[]) => {
      if (elements.length > 0) {
        const newIndex = elements[0].index
        setSelectedSegment(prev => prev !== newIndex ? newIndex : prev)
      } else {
        setSelectedSegment(prev => prev !== null ? null : prev)
      }
    },
    animation: {
      animateRotate: true,
      animateScale: true,
      duration: 1000,
      easing: 'easeInOutQuart' as const
    }
  }), [isDark, chartConfig.total, tasks])

  // Apply hover effects
  const chartData = useMemo(() => {
    const hoverColors = [
      '#1D4ED8', // Darker Blue
      '#059669', // Darker Green
      '#D97706', // Darker Orange
      '#7C3AED', // Darker Purple
      '#DC2626', // Darker Red
      '#4B5563'  // Darker Gray
    ]

    return {
      labels: chartConfig.labels,
      datasets: [
        {
          data: chartConfig.data,
          backgroundColor: chartConfig.colors.slice(0, chartConfig.labels.length).map((color, index) => 
            selectedSegment === index ? hoverColors[index] : color
          ),
          borderColor: isDark ? '#374151' : '#ffffff',
          borderWidth: 3,
          hoverBorderWidth: 4,
          hoverOffset: 15,
          offset: selectedSegment !== null ? chartConfig.data.map((_, index) => index === selectedSegment ? 20 : 0) : 0,
          spacing: 2,
          cutout: '60%',
        }
      ],
      total: chartConfig.total
    }
  }, [chartConfig, selectedSegment, isDark])

  const centerText = useMemo(() => {
    if (selectedSegment !== null) {
      const category = chartConfig.labels[selectedSegment]
      const value = chartConfig.data[selectedSegment]
      const hours = Math.floor(value / 60)
      const mins = value % 60
      const percentage = ((value / chartConfig.total) * 100).toFixed(1)
      
      return {
        title: category,
        time: `${hours}h ${mins}m`,
        percentage: `${percentage}%`
      }
    }
    
    const totalHours = Math.floor(chartConfig.total / 60)
    const totalMins = chartConfig.total % 60
    return {
      title: 'Total Time',
      time: `${totalHours}h ${totalMins}m`,
      percentage: '100%'
    }
  }, [selectedSegment, chartConfig])

  if (chartConfig.total === 0) {
    return <p className="py-12 text-center text-gray-600 dark:text-gray-400">No tasks in this period</p>
  }

  return (
    <div className="relative">
      <div className="h-80 relative">
        <Doughnut ref={chartRef} data={chartData} options={options} />
        
        {/* Center Text */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center">
            <div className="text-lg font-bold text-gray-900 dark:text-white">
              {centerText.title}
            </div>
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {centerText.time}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              {centerText.percentage}
            </div>
          </div>
        </div>
      </div>
      
      {/* Interactive Legend */}
      <div className="mt-4 grid grid-cols-2 gap-2">
        {chartConfig.labels.map((label: string, index: number) => {
          const value = chartConfig.data[index]
          const hours = Math.floor(value / 60)
          const mins = value % 60
          const percentage = ((value / chartConfig.total) * 100).toFixed(1)
          const color = chartConfig.colors[index]
          
          return (
            <div
              key={`${label}-${index}`}
              className={`p-3 rounded-lg border transition-all duration-200 cursor-pointer ${
                selectedSegment === index
                  ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-700'
                  : 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600'
              }`}
              onMouseEnter={() => setSelectedSegment(index)}
              onMouseLeave={() => setSelectedSegment(null)}
            >
              <div className="flex items-center space-x-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: color }}
                />
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {label}
                </span>
              </div>
              <div className="mt-1 text-xs text-gray-600 dark:text-gray-400">
                {hours}h {mins}m ({percentage}%)
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
