"use client"

import { useEffect, useState } from 'react'
import { useTaskStore } from '@/stores/task-store'
import { useThemeStore } from '@/stores/theme-store'
import Dashboard from '@/components/dashboard'
import TasksPage from '@/components/tasks-page'
import AnalyticsPage from '@/components/analytics-page'
import Sidebar from '@/components/sidebar'
import Header from '@/components/header'

export default function Home() {
  const { initializeStore } = useTaskStore()
  const { initializeTheme } = useThemeStore()
  const [activeTab, setActiveTab] = useState('dashboard')

  useEffect(() => {
    initializeStore()
    initializeTheme()
  }, [initializeStore, initializeTheme])

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />
      case 'tasks':
        return <TasksPage />
      case 'analytics':
        return <AnalyticsPage />
      default:
        return <Dashboard />
    }
  }

  return (
    <div className="flex h-screen flex-col md:flex-row bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <div className="flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-x-hidden overflow-y-auto">
          {renderContent()}
        </main>
      </div>
    </div>
  )
}
