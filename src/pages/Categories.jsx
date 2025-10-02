import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Plus, 
  Edit3, 
  Trash2, 
  Save, 
  X,
  Palette,
  Smile
} from 'lucide-react'
import useStore from '../store/useStore'
import Card from '../components/UI/Card'
import Button from '../components/UI/Button'
import Input from '../components/UI/Input'
import Modal from '../components/UI/Modal'
import Select from '../components/UI/Select'

const Categories = () => {
  const { categories, addCategory, updateCategory, deleteCategory } = useStore()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    icon: '💰',
    color: '#3b82f6',
    type: 'expense'
  })

  const predefinedIcons = [
    '💰', '🍽️', '🚗', '🛍️', '🎬', '💡', '🏥', '📚', '✈️', '🏠',
    '⛽', '🎮', '📱', '👕', '🍕', '☕', '🚌', '💊', '📖', '🎵',
    '🏋️', '🎨', '🐕', '🌱', '🔧', '💻', '📈', '🎁', '💳', '🏪'
  ]

  const predefinedColors = [
    '#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16',
    '#22c55e', '#10b981', '#14b8a6', '#06b6d4', '#0ea5e9',
    '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7', '#d946ef',
    '#ec4899', '#f43f5e', '#64748b', '#6b7280', '#374151'
  ]

  const typeOptions = [
    { value: 'expense', label: 'Expense' },
    { value: 'income', label: 'Income' }
  ]

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (editingCategory) {
      updateCategory(editingCategory.id, formData)
    } else {
      addCategory(formData)
    }
    
    resetForm()
  }

  const resetForm = () => {
    setFormData({
      name: '',
      icon: '💰',
      color: '#3b82f6',
      type: 'expense'
    })
    setEditingCategory(null)
    setIsModalOpen(false)
  }

  const handleEdit = (category) => {
    setEditingCategory(category)
    setFormData({
      name: category.name,
      icon: category.icon,
      color: category.color,
      type: category.type
    })
    setIsModalOpen(true)
  }

  const handleDelete = (categoryId) => {
    if (window.confirm('Are you sure you want to delete this category? This action cannot be undone.')) {
      deleteCategory(categoryId)
    }
  }

  const expenseCategories = categories.filter(cat => cat.type === 'expense')
  const incomeCategories = categories.filter(cat => cat.type === 'income')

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
            Categories
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage your transaction categories
          </p>
        </div>
        <Button
          onClick={() => setIsModalOpen(true)}
          icon={<Plus className="h-4 w-4" />}
        >
          Add Category
        </Button>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expense Categories */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <Card>
            <div className="flex items-center gap-2 mb-6">
              <div className="w-3 h-3 bg-danger-500 rounded-full"></div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Expense Categories ({expenseCategories.length})
              </h3>
            </div>
            
            <div className="space-y-3">
              {expenseCategories.map((category) => (
                <motion.div
                  key={category.id}
                  className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                  whileHover={{ scale: 1.02 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-10 h-10 rounded-lg flex items-center justify-center text-lg"
                      style={{ backgroundColor: category.color + '20' }}
                    >
                      {category.icon}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-gray-100">
                        {category.name}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <div 
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: category.color }}
                        ></div>
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                          {category.color}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(category)}
                      icon={<Edit3 className="h-4 w-4" />}
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(category.id)}
                      className="text-danger-600 hover:text-danger-700 hover:bg-danger-50"
                      icon={<Trash2 className="h-4 w-4" />}
                    />
                  </div>
                </motion.div>
              ))}
              
              {expenseCategories.length === 0 && (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  No expense categories yet
                </div>
              )}
            </div>
          </Card>
        </motion.div>

        {/* Income Categories */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Card>
            <div className="flex items-center gap-2 mb-6">
              <div className="w-3 h-3 bg-success-500 rounded-full"></div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Income Categories ({incomeCategories.length})
              </h3>
            </div>
            
            <div className="space-y-3">
              {incomeCategories.map((category) => (
                <motion.div
                  key={category.id}
                  className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                  whileHover={{ scale: 1.02 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-10 h-10 rounded-lg flex items-center justify-center text-lg"
                      style={{ backgroundColor: category.color + '20' }}
                    >
                      {category.icon}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-gray-100">
                        {category.name}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <div 
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: category.color }}
                        ></div>
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                          {category.color}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(category)}
                      icon={<Edit3 className="h-4 w-4" />}
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(category.id)}
                      className="text-danger-600 hover:text-danger-700 hover:bg-danger-50"
                      icon={<Trash2 className="h-4 w-4" />}
                    />
                  </div>
                </motion.div>
              ))}
              
              {incomeCategories.length === 0 && (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  No income categories yet
                </div>
              )}
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Add/Edit Category Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={resetForm}
        title={editingCategory ? 'Edit Category' : 'Add New Category'}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            label="Category Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Enter category name"
            required
          />

          <Select
            label="Type"
            value={formData.type}
            onChange={(value) => setFormData({ ...formData, type: value })}
            options={typeOptions}
          />

          {/* Icon Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              <Smile className="h-4 w-4 inline mr-2" />
              Icon
            </label>
            <div className="grid grid-cols-10 gap-2 max-h-32 overflow-y-auto">
              {predefinedIcons.map((icon) => (
                <button
                  key={icon}
                  type="button"
                  className={`w-8 h-8 rounded-lg flex items-center justify-center text-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${
                    formData.icon === icon 
                      ? 'bg-primary-100 dark:bg-primary-900 ring-2 ring-primary-500' 
                      : 'bg-gray-50 dark:bg-gray-800'
                  }`}
                  onClick={() => setFormData({ ...formData, icon })}
                >
                  {icon}
                </button>
              ))}
            </div>
          </div>

          {/* Color Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              <Palette className="h-4 w-4 inline mr-2" />
              Color
            </label>
            <div className="grid grid-cols-10 gap-2">
              {predefinedColors.map((color) => (
                <button
                  key={color}
                  type="button"
                  className={`w-8 h-8 rounded-lg transition-all ${
                    formData.color === color 
                      ? 'ring-2 ring-gray-400 ring-offset-2 ring-offset-white dark:ring-offset-gray-800' 
                      : 'hover:scale-110'
                  }`}
                  style={{ backgroundColor: color }}
                  onClick={() => setFormData({ ...formData, color })}
                />
              ))}
            </div>
            <div className="mt-3">
              <input
                type="color"
                value={formData.color}
                onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                className="w-full h-10 rounded-lg border border-gray-300 dark:border-gray-600"
              />
            </div>
          </div>

          {/* Preview */}
          <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Preview:</p>
            <div className="flex items-center gap-3">
              <div 
                className="w-10 h-10 rounded-lg flex items-center justify-center text-lg"
                style={{ backgroundColor: formData.color + '20' }}
              >
                {formData.icon}
              </div>
              <div>
                <p className="font-medium text-gray-900 dark:text-gray-100">
                  {formData.name || 'Category Name'}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <div 
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: formData.color }}
                  ></div>
                  <span className="text-sm text-gray-500 dark:text-gray-400 capitalize">
                    {formData.type}
                  </span>
                </div>
              </div>
            </div>
          </div>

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
              {editingCategory ? 'Update' : 'Create'} Category
            </Button>
          </div>
        </form>
      </Modal>
    </motion.div>
  )
}

export default Categories
