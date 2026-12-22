"use client"

import { useState } from 'react'
import { X } from 'lucide-react'
import { useTaskStore } from '@/stores/task-store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface TaskFormProps {
  onClose: () => void
  task?: any
}

export default function TaskForm({ onClose, task }: TaskFormProps) {
  const { addTask, updateTask } = useTaskStore()
  const [formData, setFormData] = useState({
    name: task?.name || '',
    timeSpent: task?.timeSpent || 0,
    category: task?.category || 'Work',
    date: task?.date || new Date().toISOString().split('T')[0]
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.name.trim()) return

    if (task) {
      updateTask(task.id, formData)
    } else {
      addTask(formData)
    }
    
    onClose()
  }

  const handleTimeChange = (field: 'hours' | 'minutes', value: string) => {
    const numValue = parseInt(value) || 0
    const currentHours = Math.floor(formData.timeSpent / 60)
    const currentMinutes = formData.timeSpent % 60
    
    if (field === 'hours') {
      setFormData(prev => ({
        ...prev,
        timeSpent: numValue * 60 + currentMinutes
      }))
    } else {
      setFormData(prev => ({
        ...prev,
        timeSpent: currentHours * 60 + numValue
      }))
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            {task ? 'Edit Task' : 'Add New Task'}
          </h2>
          <Button onClick={onClose} variant="ghost" size="sm">
            <X className="w-4 h-4" />
          </Button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="name">Task Name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="Enter task name"
              required
            />
          </div>
          
          <div>
            <Label>Time Spent</Label>
            <div className="flex space-x-2">
              <div className="flex-1">
                <Input
                  type="number"
                  min="0"
                  max="23"
                  value={Math.floor(formData.timeSpent / 60)}
                  onChange={(e) => handleTimeChange('hours', e.target.value)}
                  placeholder="Hours"
                />
              </div>
              <div className="flex-1">
                <Input
                  type="number"
                  min="0"
                  max="59"
                  value={formData.timeSpent % 60}
                  onChange={(e) => handleTimeChange('minutes', e.target.value)}
                  placeholder="Minutes"
                />
              </div>
            </div>
          </div>
          
          <div>
            <Label htmlFor="category">Category</Label>
            <Select
              value={formData.category}
              onValueChange={(value) => setFormData(prev => ({ ...prev, category: value as any }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Work">Work</SelectItem>
                <SelectItem value="Study">Study</SelectItem>
                <SelectItem value="Exercise">Exercise</SelectItem>
                <SelectItem value="Personal">Personal</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              type="date"
              value={formData.date}
              onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
              required
            />
          </div>
          
          <div className="flex space-x-3 pt-4">
            <Button type="submit" className="flex-1">
              {task ? 'Update Task' : 'Add Task'}
            </Button>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
