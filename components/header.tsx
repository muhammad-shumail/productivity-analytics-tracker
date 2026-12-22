"use client"

import { Moon, Sun, Download } from 'lucide-react'
import { useThemeStore } from '@/stores/theme-store'
import { useTaskStore } from '@/stores/task-store'
import { exportToCSV } from '@/utils/export'
import { Button } from '@/components/ui/button'

export default function Header() {
  const { isDark, toggleTheme } = useThemeStore()
  const { tasks } = useTaskStore()

  const handleExport = () => {
    exportToCSV(tasks)
  }

  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 transition-colors duration-200">
      <div className="px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Productivity Tracker
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Track your time and boost productivity
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          <Button
            onClick={handleExport}
            variant="outline"
            size="sm"
            className="flex items-center space-x-2"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </Button>
          
          <Button
            onClick={toggleTheme}
            variant="ghost"
            size="sm"
            className="p-2"
          >
            {isDark ? (
              <Sun className="w-5 h-5" />
            ) : (
              <Moon className="w-5 h-5" />
            )}
          </Button>
        </div>
      </div>
    </header>
  )
}
