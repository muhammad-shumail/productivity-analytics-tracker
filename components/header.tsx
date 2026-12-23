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
      <div className="px-4 py-3 md:px-6 md:py-4 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-lg md:text-2xl font-bold text-gray-900 dark:text-white">
            Productivity Tracker
          </h1>
          <p className="hidden sm:block text-sm text-gray-600 dark:text-gray-400">
            Track your time and boost productivity
          </p>
        </div>
        
        <div className="flex shrink-0 items-center gap-2">
          <Button
            onClick={handleExport}
            variant="outline"
            size="sm"
            className="flex items-center space-x-2"
            aria-label="Export CSV"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Export CSV</span>
          </Button>
          
          <Button
            onClick={toggleTheme}
            variant="ghost"
            size="sm"
            className="p-2"
            aria-label="Toggle dark mode"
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
