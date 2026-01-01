import React from 'react'
import { cn } from '@/utils'

interface EmptyProps {
  title?: string
  description?: string
  icon?: React.ReactNode
  action?: React.ReactNode
  className?: string
}

export const Empty: React.FC<EmptyProps> = ({
  title = '沒有資料',
  description = '暫時沒有相關內容',
  icon,
  action,
  className,
}) => {
  return (
    <div className={cn(
      'text-center py-12',
      className
    )}>
      {icon && (
        <div className="flex justify-center mb-4">
          {icon}
        </div>
      )}

      <div className="text-lg font-medium text-gray-900 mb-2">
        {title}
      </div>

      {description && (
        <div className="text-sm text-gray-500 mb-4">
          {description}
        </div>
      )}

      {action && (
        <div className="flex justify-center">
          {action}
        </div>
      )}
    </div>
  )
}
