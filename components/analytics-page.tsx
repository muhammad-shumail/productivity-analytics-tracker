"use client"

import { useState, useMemo } from 'react'
import { Calendar, TrendingUp, BarChart3, PieChart } from 'lucide-react'
import { useTaskStore } from '@/stores/task-store'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import TimeChart from '@/components/charts/time-chart'
import CategoryChart from '@/components/charts/category-chart'
import WeeklyChart from '@/components/charts/weekly-chart'
import ProductivityChart from '@/components/charts/productivity-chart'
import AnalyticsStats from '@/components/analytics-stats'

export default function AnalyticsPage() {
  const { tasks } = useTaskStore()
  const [timeRange, setTimeRange] = useState('week')
  const [chartType, setChartType] = useState('time')

  const filteredData = useMemo(() => {
    const now = new Date()
    let startDate: Date

    switch (timeRange) {
      case 'today':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate())
        break
      case 'week':
        startDate = new Date(now)
        startDate.setDate(now.getDate() - now.getDay())
        break
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1)
        break
      case 'quarter':
        const quarter = Math.floor(now.getMonth() / 3)
        startDate = new Date(now.getFullYear(), quarter * 3, 1)
        break
      case 'year':
        startDate = new Date(now.getFullYear(), 0, 1)
        break
      default:
        startDate = new Date(0) // All time
    }

    const startDateStr = startDate.toISOString().split('T')[0]
    return tasks.filter(task => task.date >= startDateStr)
  }, [tasks, timeRange])

  const renderChart = () => {
    switch (chartType) {
      case 'time':
        return <TimeChart tasks={filteredData} timeRange={timeRange} />
      case 'category':
        return <CategoryChart tasks={filteredData} />
      case 'weekly':
        return <WeeklyChart tasks={filteredData} />
      case 'productivity':
        return <ProductivityChart tasks={filteredData} timeRange={timeRange} />
      default:
        return <TimeChart tasks={filteredData} timeRange={timeRange} />
    }
  }

  const chartOptions = [
    { value: 'time', label: 'Time Tracking', icon: TrendingUp },
    { value: 'category', label: 'Category Breakdown', icon: PieChart },
    { value: 'weekly', label: 'Weekly Overview', icon: BarChart3 },
    { value: 'productivity', label: 'Productivity Trends', icon: Calendar }
  ]

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Analytics
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Analyze your productivity patterns and trends
          </p>
        </div>
      </div>

      {/* Analytics Stats */}
      <AnalyticsStats tasks={filteredData} timeRange={timeRange} />

      {/* Controls */}
      <Card>
        <CardHeader>
          <CardTitle>Analytics Controls</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Time Range
              </label>
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="week">This Week</SelectItem>
                  <SelectItem value="month">This Month</SelectItem>
                  <SelectItem value="quarter">This Quarter</SelectItem>
                  <SelectItem value="year">This Year</SelectItem>
                  <SelectItem value="all">All Time</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Chart Type
              </label>
              <Select value={chartType} onValueChange={setChartType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {chartOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Chart Display */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            {(() => {
              const option = chartOptions.find(opt => opt.value === chartType)
              const IconComponent = option?.icon
              return IconComponent ? <IconComponent className="w-5 h-5" /> : null
            })()}
            <span>{chartOptions.find(opt => opt.value === chartType)?.label}</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {renderChart()}
        </CardContent>
      </Card>

      {/* Additional Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Category Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <CategoryChart tasks={filteredData} />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Weekly Comparison</CardTitle>
          </CardHeader>
          <CardContent>
            <WeeklyChart tasks={filteredData} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
