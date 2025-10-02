import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  AlertTriangle, 
  X, 
  TrendingUp, 
  Target,
  Bell,
  CheckCircle
} from 'lucide-react'
import useStore from '../store/useStore'
import Button from './UI/Button'
import Card from './UI/Card'

const BudgetAlerts = () => {
  const { 
    transactions, 
    categories, 
    budgets,
    getTransactionsByCategory 
  } = useStore()
  
  const [alerts, setAlerts] = useState([])
  const [dismissedAlerts, setDismissedAlerts] = useState(new Set())

  useEffect(() => {
    const generateAlerts = () => {
      const newAlerts = []
      const categoryTotals = getTransactionsByCategory()
      
      budgets.forEach(budget => {
        const category = categories.find(c => c.id === budget.categoryId)
        const spent = categoryTotals[budget.categoryId]?.expense || 0
        const percentage = budget.amount > 0 ? (spent / budget.amount) * 100 : 0
        
        const alertId = `budget-${budget.id}`
        
        if (!dismissedAlerts.has(alertId)) {
          if (percentage >= 100) {
            newAlerts.push({
              id: alertId,
              type: 'danger',
              title: 'Budget Exceeded',
              message: `You've exceeded your ${category?.name || 'Unknown'} budget by ${((percentage - 100)).toFixed(1)}%`,
              category: category?.name || 'Unknown',
              categoryIcon: category?.icon || '💰',
              categoryColor: category?.color || '#3b82f6',
              spent,
              budget: budget.amount,
              percentage,
              priority: 'high'
            })
          } else if (percentage >= 80) {
            newAlerts.push({
              id: alertId,
              type: 'warning',
              title: 'Budget Warning',
              message: `You've used ${percentage.toFixed(1)}% of your ${category?.name || 'Unknown'} budget`,
              category: category?.name || 'Unknown',
              categoryIcon: category?.icon || '💰',
              categoryColor: category?.color || '#3b82f6',
              spent,
              budget: budget.amount,
              percentage,
              priority: 'medium'
            })
          }
        }
      })
      
      // Sort by priority and percentage
      newAlerts.sort((a, b) => {
        const priorityOrder = { high: 3, medium: 2, low: 1 }
        if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
          return priorityOrder[b.priority] - priorityOrder[a.priority]
        }
        return b.percentage - a.percentage
      })
      
      setAlerts(newAlerts)
    }

    generateAlerts()
  }, [transactions, budgets, categories, getTransactionsByCategory, dismissedAlerts])

  const dismissAlert = (alertId) => {
    setDismissedAlerts(prev => new Set([...prev, alertId]))
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount)
  }

  if (alerts.length === 0) {
    return null
  }

  return (
    <div className="space-y-4">
      <AnimatePresence>
        {alerts.map((alert) => (
          <motion.div
            key={alert.id}
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.3 }}
          >
            <Card 
              className={`border-l-4 ${
                alert.type === 'danger' 
                  ? 'border-l-danger-500 bg-danger-50 dark:bg-danger-900/20' 
                  : 'border-l-warning-500 bg-warning-50 dark:bg-warning-900/20'
              }`}
              hover={false}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className={`p-2 rounded-lg ${
                    alert.type === 'danger' 
                      ? 'bg-danger-100 dark:bg-danger-900/40' 
                      : 'bg-warning-100 dark:bg-warning-900/40'
                  }`}>
                    {alert.type === 'danger' ? (
                      <AlertTriangle className={`h-5 w-5 ${
                        alert.type === 'danger' ? 'text-danger-600' : 'text-warning-600'
                      }`} />
                    ) : (
                      <TrendingUp className="h-5 w-5 text-warning-600" />
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className={`font-semibold ${
                        alert.type === 'danger' ? 'text-danger-800 dark:text-danger-200' : 'text-warning-800 dark:text-warning-200'
                      }`}>
                        {alert.title}
                      </h4>
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-6 h-6 rounded flex items-center justify-center text-sm"
                          style={{ backgroundColor: alert.categoryColor + '20' }}
                        >
                          {alert.categoryIcon}
                        </div>
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          {alert.category}
                        </span>
                      </div>
                    </div>
                    
                    <p className={`text-sm mb-3 ${
                      alert.type === 'danger' ? 'text-danger-700 dark:text-danger-300' : 'text-warning-700 dark:text-warning-300'
                    }`}>
                      {alert.message}
                    </p>
                    
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <Target className="h-4 w-4 text-gray-500" />
                        <span className="text-gray-600 dark:text-gray-400">
                          Budget: {formatCurrency(alert.budget)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-gray-500" />
                        <span className="text-gray-600 dark:text-gray-400">
                          Spent: {formatCurrency(alert.spent)}
                        </span>
                      </div>
                    </div>
                    
                    {/* Progress bar */}
                    <div className="mt-3">
                      <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400 mb-1">
                        <span>Progress</span>
                        <span>{alert.percentage.toFixed(1)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full transition-all duration-300 ${
                            alert.type === 'danger' ? 'bg-danger-500' : 'bg-warning-500'
                          }`}
                          style={{ width: `${Math.min(100, alert.percentage)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
                
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => dismissAlert(alert.id)}
                  className="p-1 text-gray-400 hover:text-gray-600"
                  icon={<X className="h-4 w-4" />}
                />
              </div>
            </Card>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

export default BudgetAlerts
