import { motion } from 'framer-motion'
import { useLocation, useNavigate } from 'react-router-dom'
import { 
  LayoutDashboard, 
  Plus, 
  List, 
  Tags, 
  BarChart3, 
  Target,
  Settings,
  Menu,
  X,
  LogOut
} from 'lucide-react'
import useStore from '../../store/useStore'
import Button from '../UI/Button'

const Sidebar = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const { sidebarOpen, toggleSidebar, logout } = useStore()
  
  const menuItems = [
    { 
      path: '/dashboard', 
      icon: LayoutDashboard, 
      label: 'Dashboard',
      color: 'text-blue-500'
    },
    { 
      path: '/add-transaction', 
      icon: Plus, 
      label: 'Add Transaction',
      color: 'text-green-500'
    },
    { 
      path: '/transactions', 
      icon: List, 
      label: 'Transactions',
      color: 'text-purple-500'
    },
    { 
      path: '/categories', 
      icon: Tags, 
      label: 'Categories',
      color: 'text-orange-500'
    },
    { 
      path: '/analytics', 
      icon: BarChart3, 
      label: 'Analytics',
      color: 'text-pink-500'
    },
    { 
      path: '/budgets', 
      icon: Target, 
      label: 'Budgets',
      color: 'text-indigo-500'
    },
  ]
  
  const handleLogout = () => {
    logout()
    navigate('/login')
  }
  
  return (
    <motion.div
      className={`fixed left-0 top-0 h-full bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 shadow-lg z-40 transition-all duration-300 ${
        sidebarOpen ? 'w-64' : 'w-16'
      }`}
      initial={false}
      animate={{ width: sidebarOpen ? 256 : 64 }}
    >
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <motion.div
            className="flex items-center gap-3"
            initial={false}
            animate={{ opacity: sidebarOpen ? 1 : 0 }}
          >
            <div className="w-8 h-8 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">ET</span>
            </div>
            {sidebarOpen && (
              <span className="font-semibold text-gray-900 dark:text-gray-100">
                Expense Tracker
              </span>
            )}
          </motion.div>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleSidebar}
            className="p-2"
            icon={sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          />
        </div>
        
        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon
            const isActive = location.pathname === item.path
            
            return (
              <motion.button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`sidebar-item w-full ${isActive ? 'active' : ''}`}
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.98 }}
              >
                <Icon className={`h-5 w-5 ${isActive ? item.color : ''}`} />
                {sidebarOpen && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.1 }}
                  >
                    {item.label}
                  </motion.span>
                )}
              </motion.button>
            )
          })}
        </nav>
        
        {/* Footer */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          <Button
            variant="ghost"
            onClick={handleLogout}
            className="sidebar-item w-full text-danger-600 hover:text-danger-700 hover:bg-danger-50 dark:hover:bg-danger-900/20"
            icon={<LogOut className="h-5 w-5" />}
          >
            {sidebarOpen && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
              >
                Logout
              </motion.span>
            )}
          </Button>
        </div>
      </div>
    </motion.div>
  )
}

export default Sidebar
