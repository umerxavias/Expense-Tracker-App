import { useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { DollarSign, Calendar, FileText, Tag, ArrowLeft, Check } from 'lucide-react'
import useStore from '../store/useStore'
import Card from '../components/UI/Card'
import Button from '../components/UI/Button'
import Input from '../components/UI/Input'
import Select from '../components/UI/Select'

const AddTransaction = () => {
  const navigate = useNavigate()
  const { categories, addTransaction } = useStore()
  
  const [formData, setFormData] = useState({
    type: 'expense',
    amount: '',
    categoryId: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    notes: ''
  })
  
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  
  // Filter categories by type
  const filteredCategories = categories.filter(cat => cat.type === formData.type)
  
  const categoryOptions = filteredCategories.map(cat => ({
    value: cat.id,
    label: `${cat.icon} ${cat.name}`
  }))
  
  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }
  }
  
  const validateForm = () => {
    const newErrors = {}
    
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      newErrors.amount = 'Please enter a valid amount'
    }
    
    if (!formData.categoryId) {
      newErrors.categoryId = 'Please select a category'
    }
    
    if (!formData.description.trim()) {
      newErrors.description = 'Please enter a description'
    }
    
    if (!formData.date) {
      newErrors.date = 'Please select a date'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }
  
  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) return
    
    setLoading(true)
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      const transaction = {
        ...formData,
        amount: parseFloat(formData.amount)
      }
      
      addTransaction(transaction)
      
      // Reset form
      setFormData({
        type: 'expense',
        amount: '',
        categoryId: '',
        description: '',
        date: new Date().toISOString().split('T')[0],
        notes: ''
      })
      
      // Show success and redirect
      setTimeout(() => {
        navigate('/transactions')
      }, 1500)
      
    } catch (error) {
      console.error('Error adding transaction:', error)
    } finally {
      setLoading(false)
    }
  }
  
  return (
    <motion.div
      className="max-w-2xl mx-auto space-y-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          onClick={() => navigate(-1)}
          icon={<ArrowLeft className="h-4 w-4" />}
        />
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            Add Transaction
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Record a new income or expense transaction
          </p>
        </div>
      </div>
      
      <Card gradient>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Transaction Type */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Transaction Type
            </label>
            <div className="grid grid-cols-2 gap-4">
              <motion.button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, type: 'income', categoryId: '' }))}
                className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                  formData.type === 'income'
                    ? 'border-success-500 bg-success-50 dark:bg-success-900/20 text-success-700 dark:text-success-400'
                    : 'border-gray-300 dark:border-gray-600 hover:border-success-300'
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="text-center">
                  <div className="text-2xl mb-2">💰</div>
                  <div className="font-medium">Income</div>
                </div>
              </motion.button>
              
              <motion.button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, type: 'expense', categoryId: '' }))}
                className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                  formData.type === 'expense'
                    ? 'border-danger-500 bg-danger-50 dark:bg-danger-900/20 text-danger-700 dark:text-danger-400'
                    : 'border-gray-300 dark:border-gray-600 hover:border-danger-300'
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="text-center">
                  <div className="text-2xl mb-2">💸</div>
                  <div className="font-medium">Expense</div>
                </div>
              </motion.button>
            </div>
          </div>
          
          {/* Amount and Category Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Amount"
              name="amount"
              type="number"
              step="0.01"
              min="0"
              value={formData.amount}
              onChange={handleChange}
              placeholder="0.00"
              icon={<DollarSign className="h-4 w-4" />}
              error={errors.amount}
              required
            />
            
            <Select
              label="Category"
              name="categoryId"
              value={formData.categoryId}
              onChange={handleChange}
              options={categoryOptions}
              placeholder={`Select ${formData.type} category`}
              error={errors.categoryId}
              required
            />
          </div>
          
          {/* Description and Date Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter transaction description"
              icon={<FileText className="h-4 w-4" />}
              error={errors.description}
              required
            />
            
            <Input
              label="Date"
              name="date"
              type="date"
              value={formData.date}
              onChange={handleChange}
              icon={<Calendar className="h-4 w-4" />}
              error={errors.date}
              required
            />
          </div>
          
          {/* Notes */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Notes (Optional)
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              placeholder="Add any additional notes..."
              rows={3}
              className="input-field resize-none"
            />
          </div>
          
          {/* Preview */}
          {formData.amount && formData.categoryId && formData.description && (
            <motion.div
              className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              transition={{ duration: 0.3 }}
            >
              <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-2">
                Transaction Preview
              </h4>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center text-lg"
                       style={{ 
                         backgroundColor: categories.find(c => c.id === formData.categoryId)?.color + '20' 
                       }}>
                    {categories.find(c => c.id === formData.categoryId)?.icon || '💰'}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-gray-100">
                      {formData.description}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {categories.find(c => c.id === formData.categoryId)?.name}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-semibold text-lg ${
                    formData.type === 'income' 
                      ? 'text-success-600' 
                      : 'text-danger-600'
                  }`}>
                    {formData.type === 'income' ? '+' : '-'}
                    ${parseFloat(formData.amount || 0).toFixed(2)}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {new Date(formData.date).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </motion.div>
          )}
          
          {/* Submit Buttons */}
          <div className="flex gap-4 pt-6">
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate(-1)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={loading}
              className="flex-1"
              icon={<Check className="h-4 w-4" />}
            >
              Add Transaction
            </Button>
          </div>
        </form>
      </Card>
    </motion.div>
  )
}

export default AddTransaction
