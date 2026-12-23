"use client"

import { useState } from 'react'
import { BarChart3, Clock, Plus, List, TrendingUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import TaskForm from '@/components/task-form'

interface SidebarProps {
  activeTab: string
  setActiveTab: (tab: string) => void
}

export default function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  const [showTaskForm, setShowTaskForm] = useState(false)

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'tasks', label: 'Tasks', icon: List },
    { id: 'analytics', label: 'Analytics', icon: TrendingUp },
  ]

  return (
    <>
      <div className="w-full shrink-0 md:w-64 bg-white dark:bg-gray-800 shadow-lg border-b md:border-b-0 md:border-r border-gray-200 dark:border-gray-700 transition-colors duration-200">
        <div className="p-3 md:p-6">
          <div className="hidden md:flex items-center space-x-2 mb-8">
            <Clock className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            <span className="text-xl font-bold text-gray-900 dark:text-white">
              TimeTracker
            </span>
          </div>
          
          <Button
            onClick={() => setShowTaskForm(true)}
            className="w-full mb-3 md:mb-6 bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Task
          </Button>
          
          <nav className="flex gap-1 md:block md:space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex-1 md:w-full flex items-center justify-center md:justify-start gap-2 md:gap-3 px-2 md:px-4 py-2 md:py-3 rounded-lg text-left transition-colors duration-200 ${
                    activeTab === item.id
                      ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </button>
              )
            })}
          </nav>
        </div>
      </div>
      
      {showTaskForm && (
        <TaskForm onClose={() => setShowTaskForm(false)} />
      )}
    </>
  )
}
