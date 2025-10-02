import { useState } from 'react'
import Sidebar from './Sidebar'
import Header from './Header'
import useStore from '../../store/useStore'

const Layout = ({ children }) => {
  const { sidebarOpen } = useStore()
  
  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      <Sidebar />
      <div className={`flex-1 flex flex-col overflow-hidden transition-all duration-300 ${
        sidebarOpen ? 'ml-64' : 'ml-16'
      }`}>
        <Header />
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
        
        {/* Footer */}
        <footer className="border-t border-gray-200 dark:border-gray-700 px-6 py-4">
          <div className="text-center text-sm text-gray-500 dark:text-gray-400">
            Created by <span className="font-medium text-primary-600 dark:text-primary-400">Umer Khan</span> • ID: 402480
          </div>
        </footer>
      </div>
    </div>
  )
}

export default Layout
