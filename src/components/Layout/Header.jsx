import { motion } from 'framer-motion'
import { Sun, Moon, Bell, Search, User } from 'lucide-react'
import useStore from '../../store/useStore'
import Button from '../UI/Button'
import Input from '../UI/Input'

const Header = () => {
  const { darkMode, toggleDarkMode, user } = useStore()
  
  return (
    <motion.header 
      className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4"
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center justify-between">
        {/* Search */}
        <div className="flex-1 max-w-md">
          <Input
            placeholder="Search transactions..."
            icon={<Search className="h-4 w-4" />}
            className="bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600"
          />
        </div>
        
        {/* Actions */}
        <div className="flex items-center gap-4">
          {/* Dark mode toggle */}
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleDarkMode}
            className="p-2"
            icon={darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          />
          
          {/* Notifications */}
          <Button
            variant="ghost"
            size="sm"
            className="p-2 relative"
            icon={<Bell className="h-5 w-5" />}
          >
            <span className="absolute -top-1 -right-1 h-3 w-3 bg-danger-500 rounded-full"></span>
          </Button>
          
          {/* User menu */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full flex items-center justify-center">
              <User className="h-4 w-4 text-white" />
            </div>
            <div className="hidden md:block">
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                {user?.name || 'John Doe'}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {user?.email || 'john@example.com'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </motion.header>
  )
}

export default Header
