import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Plus, 
  Edit3, 
  Trash2, 
  Save, 
  X,
  Target,
  TrendingUp,
  AlertTriangle,
  CheckCircle
} from 'lucide-react'
import useStore from '../store/useStore'
import Card from '../components/UI/Card'
import Button from '../components/UI/Button'
import Input from '../components/UI/Input'
import Modal from '../components/UI/Modal'
import Select from '../components/UI/Select'
import BudgetAlerts from '../components/BudgetAlerts'

const Budgets = () => {
  const { 
    budgets, 
    categories, 
    addBudget, 
    updateBudget, 
    deleteBudget,
    getTransactionsByCategory
  } = useStore()
  
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingBudget, setEditingBudget] = useState(null)
  const [formData, setFormData] = useState({
    categoryId: '',
    amount: '',
    period: 'monthly'
  })

  const categoryTotals = getTransactionsByCategory()
  
  const periodOptions = [
    { value: 'weekly', label: 'Weekly' },
    { value: 'monthly', label: 'Monthly' },
    { value: 'yearly', label: 'Yearly' }
  ]

  const availableCategories = categories.filter(cat => 
    cat.type === 'expense' && !budgets.some(budget => budget.categoryId === cat.id)
  )

  const categoryOptions = availableCategories.map(cat => ({
    value: cat.id,
    label: cat.name
  }))

  const handleSubmit = (e) => {
    e.preventDefault()
    
    const budgetData = {
      ...formData,
      amount: parseFloat(formData.amount)
    }
    
    if (editingBudget) {
      updateBudget(editingBudget.id, budgetData)
    } else {
      addBudget(budgetData)
    }
    
    resetForm()
  }

  const resetForm = () => {
    setFormData({
      categoryId: '',
      amount: '',
      period: 'monthly'
    })
    setEditingBudget(null)
    setIsModalOpen(false)
  }

  const handleEdit = (budget) => {
    setEditingBudget(budget)
    setFormData({
      categoryId: budget.categoryId,
      amount: budget.amount.toString(),
      period: budget.period
    })
    setIsModalOpen(true)
  }

  const handleDelete = (budgetId) => {
    if (window.confirm('Are you sure you want to delete this budget? This action cannot be undone.')) {
      deleteBudget(budgetId)
    }
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount)
  }

  const getBudgetStatus = (budget) => {
    const spent = categoryTotals[budget.categoryId]?.expense || 0
    const percentage = budget.amount > 0 ? (spent / budget.amount) * 100 : 0
    
    if (percentage >= 100) return { status: 'over', color: 'danger', icon: AlertTriangle }
    if (percentage >= 80) return { status: 'warning', color: 'warning', icon: TrendingUp }
    return { status: 'good', color: 'success', icon: CheckCircle }
  }

  return (
    <motion.div
      className="space-y-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            Budgets
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Set and track your spending limits
          </p>
        </div>
        <Button
          onClick={() => setIsModalOpen(true)}
          icon={<Plus className="h-4 w-4" />}
          disabled={availableCategories.length === 0}
        >
          Add Budget
        </Button>
      </div>

      {/* Budget Alerts */}
      <BudgetAlerts />

      {/* Budgets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {budgets.map((budget) => {
          const category = categories.find(c => c.id === budget.categoryId)
          const spent = categoryTotals[budget.categoryId]?.expense || 0
          const remaining = Math.max(0, budget.amount - spent)
          const percentage = budget.amount > 0 ? (spent / budget.amount) * 100 : 0
          const budgetStatus = getBudgetStatus(budget)
          const StatusIcon = budgetStatus.icon

          return (
            <motion.div
              key={budget.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              whileHover={{ scale: 1.02 }}
            >
              <Card className="relative overflow-hidden">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-12 h-12 rounded-lg flex items-center justify-center text-xl"
                      style={{ backgroundColor: category?.color + '20' }}
                    >
                      {category?.icon || '💰'}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                        {category?.name || 'Unknown Category'}
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 capitalize">
                        {budget.period}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <div className={`p-2 rounded-lg bg-${budgetStatus.color}-50 dark:bg-${budgetStatus.color}-900/20`}>
                      <StatusIcon className={`h-4 w-4 text-${budgetStatus.color}-500`} />
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(budget)}
                        icon={<Edit3 className="h-4 w-4" />}
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(budget.id)}
                        className="text-danger-600 hover:text-danger-700 hover:bg-danger-50"
                        icon={<Trash2 className="h-4 w-4" />}
                      />
                    </div>
                  </div>
                </div>

                {/* Budget Progress */}
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Spent</span>
                    <span className="font-medium text-gray-900 dark:text-gray-100">
                      {formatCurrency(spent)}
                    </span>
                  </div>
                  
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                    <div 
                      className={`h-3 rounded-full transition-all duration-300 ${
                        percentage >= 100 ? 'bg-danger-500' :
                        percentage >= 80 ? 'bg-warning-500' :
                        'bg-success-500'
                      }`}
                      style={{ width: `${Math.min(100, percentage)}%` }}
                    />
                  </div>
                  
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">
                      {percentage.toFixed(1)}% used
                    </span>
                    <span className="font-medium text-gray-900 dark:text-gray-100">
                      {formatCurrency(budget.amount)}
                    </span>
                  </div>
                  
                  <div className={`text-center p-3 rounded-lg ${
                    percentage >= 100 ? 'bg-danger-50 dark:bg-danger-900/20' :
                    percentage >= 80 ? 'bg-warning-50 dark:bg-warning-900/20' :
                    'bg-success-50 dark:bg-success-900/20'
                  }`}>
                    <p className={`text-sm font-medium ${
                      percentage >= 100 ? 'text-danger-700 dark:text-danger-300' :
                      percentage >= 80 ? 'text-warning-700 dark:text-warning-300' :
                      'text-success-700 dark:text-success-300'
                    }`}>
                      {percentage >= 100 ? 
                        `Over budget by ${formatCurrency(spent - budget.amount)}` :
                        `${formatCurrency(remaining)} remaining`
                      }
                    </p>
                  </div>
                </div>
              </Card>
            </motion.div>
          )
        })}
        
        {budgets.length === 0 && (
          <div className="col-span-full">
            <Card className="text-center py-12">
              <Target className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                No budgets set
              </h3>
              <p className="text-gray-500 dark:text-gray-400 mb-6">
                Create your first budget to start tracking your spending limits
              </p>
              <Button
                onClick={() => setIsModalOpen(true)}
                icon={<Plus className="h-4 w-4" />}
                disabled={availableCategories.length === 0}
              >
                {availableCategories.length === 0 ? 'No categories available' : 'Create Budget'}
              </Button>
            </Card>
          </div>
        )}
      </div>

      {/* Add/Edit Budget Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={resetForm}
        title={editingBudget ? 'Edit Budget' : 'Create New Budget'}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <Select
            label="Category"
            value={formData.categoryId}
            onChange={(value) => setFormData({ ...formData, categoryId: value })}
            options={editingBudget ? 
              [{ value: editingBudget.categoryId, label: categories.find(c => c.id === editingBudget.categoryId)?.name }] :
              categoryOptions
            }
            placeholder="Select a category"
            required
            disabled={editingBudget !== null}
          />

          <Input
            label="Budget Amount"
            type="number"
            step="0.01"
            min="0"
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            placeholder="Enter budget amount"
            required
          />

          <Select
            label="Period"
            value={formData.period}
            onChange={(value) => setFormData({ ...formData, period: value })}
            options={periodOptions}
          />

          {/* Preview */}
          {formData.categoryId && formData.amount && (
            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Preview:</p>
              <div className="flex items-center gap-3">
                {(() => {
                  const category = categories.find(c => c.id === formData.categoryId)
                  return (
                    <>
                      <div 
                        className="w-10 h-10 rounded-lg flex items-center justify-center text-lg"
                        style={{ backgroundColor: category?.color + '20' }}
                      >
                        {category?.icon || '💰'}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-gray-100">
                          {category?.name || 'Unknown Category'}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {formatCurrency(parseFloat(formData.amount) || 0)} per {formData.period.slice(0, -2)}
                        </p>
                      </div>
                    </>
                  )
                })()}
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={resetForm}
              icon={<X className="h-4 w-4" />}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              icon={<Save className="h-4 w-4" />}
              className="flex-1"
            >
              {editingBudget ? 'Update' : 'Create'} Budget
            </Button>
          </div>
        </form>
      </Modal>
    </motion.div>
  )
}

export default Budgets
