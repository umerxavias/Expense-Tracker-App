import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// Default categories with icons and colors
const defaultCategories = [
  { id: '1', name: 'Food & Dining', icon: '🍽️', color: '#ef4444', type: 'expense' },
  { id: '2', name: 'Transportation', icon: '🚗', color: '#3b82f6', type: 'expense' },
  { id: '3', name: 'Shopping', icon: '🛍️', color: '#8b5cf6', type: 'expense' },
  { id: '4', name: 'Entertainment', icon: '🎬', color: '#f59e0b', type: 'expense' },
  { id: '5', name: 'Bills & Utilities', icon: '💡', color: '#10b981', type: 'expense' },
  { id: '6', name: 'Healthcare', icon: '🏥', color: '#ec4899', type: 'expense' },
  { id: '7', name: 'Education', icon: '📚', color: '#6366f1', type: 'expense' },
  { id: '8', name: 'Travel', icon: '✈️', color: '#14b8a6', type: 'expense' },
  { id: '9', name: 'Salary', icon: '💰', color: '#22c55e', type: 'income' },
  { id: '10', name: 'Freelance', icon: '💻', color: '#3b82f6', type: 'income' },
  { id: '11', name: 'Investment', icon: '📈', color: '#8b5cf6', type: 'income' },
  { id: '12', name: 'Other Income', icon: '💵', color: '#f59e0b', type: 'income' },
]

const useStore = create(
  persist(
    (set, get) => ({
      // User state
      user: null,
      isAuthenticated: false,
      
      // App state
      darkMode: false,
      
      // Data state
      transactions: [],
      categories: defaultCategories,
      budgets: [],
      
      // UI state
      sidebarOpen: true,
      
      // Actions
      login: (userData) => set({ user: userData, isAuthenticated: true }),
      logout: () => set({ user: null, isAuthenticated: false }),
      
      toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      
      // Transaction actions
      addTransaction: (transaction) => set((state) => ({
        transactions: [
          ...state.transactions,
          {
            ...transaction,
            id: Date.now().toString(),
            createdAt: new Date().toISOString(),
          }
        ]
      })),
      
      updateTransaction: (id, updates) => set((state) => ({
        transactions: state.transactions.map(t => 
          t.id === id ? { ...t, ...updates } : t
        )
      })),
      
      deleteTransaction: (id) => set((state) => ({
        transactions: state.transactions.filter(t => t.id !== id)
      })),
      
      // Category actions
      addCategory: (category) => set((state) => ({
        categories: [
          ...state.categories,
          {
            ...category,
            id: Date.now().toString(),
          }
        ]
      })),
      
      updateCategory: (id, updates) => set((state) => ({
        categories: state.categories.map(c => 
          c.id === id ? { ...c, ...updates } : c
        )
      })),
      
      deleteCategory: (id) => set((state) => ({
        categories: state.categories.filter(c => c.id !== id)
      })),
      
      // Budget actions
      addBudget: (budget) => set((state) => ({
        budgets: [
          ...state.budgets,
          {
            ...budget,
            id: Date.now().toString(),
          }
        ]
      })),
      
      updateBudget: (id, updates) => set((state) => ({
        budgets: state.budgets.map(b => 
          b.id === id ? { ...b, ...updates } : b
        )
      })),
      
      deleteBudget: (id) => set((state) => ({
        budgets: state.budgets.filter(b => b.id !== id)
      })),
      
      // Computed values
      getTotalIncome: () => {
        const { transactions } = get()
        return transactions
          .filter(t => t.type === 'income')
          .reduce((sum, t) => sum + t.amount, 0)
      },
      
      getTotalExpenses: () => {
        const { transactions } = get()
        return transactions
          .filter(t => t.type === 'expense')
          .reduce((sum, t) => sum + t.amount, 0)
      },
      
      getBalance: () => {
        const { getTotalIncome, getTotalExpenses } = get()
        return getTotalIncome() - getTotalExpenses()
      },
      
      getTransactionsByCategory: () => {
        const { transactions } = get()
        const categoryTotals = {}
        
        transactions.forEach(transaction => {
          const categoryId = transaction.categoryId
          if (!categoryTotals[categoryId]) {
            categoryTotals[categoryId] = {
              income: 0,
              expense: 0,
              total: 0
            }
          }
          
          if (transaction.type === 'income') {
            categoryTotals[categoryId].income += transaction.amount
          } else {
            categoryTotals[categoryId].expense += transaction.amount
          }
          
          categoryTotals[categoryId].total = 
            categoryTotals[categoryId].income - categoryTotals[categoryId].expense
        })
        
        return categoryTotals
      },
      
      getMonthlyData: () => {
        const { transactions } = get()
        const monthlyData = {}
        
        transactions.forEach(transaction => {
          const date = new Date(transaction.date)
          const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
          
          if (!monthlyData[monthKey]) {
            monthlyData[monthKey] = {
              income: 0,
              expense: 0,
              month: monthKey
            }
          }
          
          if (transaction.type === 'income') {
            monthlyData[monthKey].income += transaction.amount
          } else {
            monthlyData[monthKey].expense += transaction.amount
          }
        })
        
        return Object.values(monthlyData).sort((a, b) => a.month.localeCompare(b.month))
      },
      
      // Export functionality
      exportToPDF: () => {
        const { transactions, categories } = get()
        
        // Create a simple HTML content for PDF
        const categoryMap = categories.reduce((acc, cat) => {
          acc[cat.id] = cat.name
          return acc
        }, {})
        
        const htmlContent = `
          <!DOCTYPE html>
          <html>
          <head>
            <title>Expense Tracker Report</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              .header { text-align: center; margin-bottom: 30px; }
              .summary { margin-bottom: 30px; }
              .summary-item { display: inline-block; margin: 10px 20px; padding: 10px; border: 1px solid #ddd; border-radius: 5px; }
              table { width: 100%; border-collapse: collapse; margin-top: 20px; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              th { background-color: #f2f2f2; }
              .income { color: #22c55e; }
              .expense { color: #ef4444; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>Expense Tracker Report</h1>
              <p>Generated on ${new Date().toLocaleDateString()}</p>
            </div>
            
            <div class="summary">
              <h2>Summary</h2>
              <div class="summary-item">
                <strong>Total Income:</strong> $${transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0).toFixed(2)}
              </div>
              <div class="summary-item">
                <strong>Total Expenses:</strong> $${transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0).toFixed(2)}
              </div>
              <div class="summary-item">
                <strong>Net Balance:</strong> $${(transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0) - transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0)).toFixed(2)}
              </div>
            </div>
            
            <h2>Transactions</h2>
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Category</th>
                  <th>Description</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                ${transactions.map(t => `
                  <tr>
                    <td>${new Date(t.date).toLocaleDateString()}</td>
                    <td class="${t.type}">${t.type.charAt(0).toUpperCase() + t.type.slice(1)}</td>
                    <td>${categoryMap[t.categoryId] || 'Unknown'}</td>
                    <td>${t.description || '-'}</td>
                    <td class="${t.type}">$${t.amount.toFixed(2)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </body>
          </html>
        `
        
        // Create a new window and print
        const printWindow = window.open('', '_blank')
        printWindow.document.write(htmlContent)
        printWindow.document.close()
        printWindow.focus()
        printWindow.print()
        printWindow.close()
      },

      exportToCSV: () => {
        const { transactions, categories } = get()
        const categoryMap = categories.reduce((acc, cat) => {
          acc[cat.id] = cat.name
          return acc
        }, {})
        
        const csvData = transactions.map(t => ({
          Date: t.date,
          Type: t.type,
          Category: categoryMap[t.categoryId] || 'Unknown',
          Amount: t.amount,
          Description: t.description || '',
          Notes: t.notes || ''
        }))
        
        const headers = Object.keys(csvData[0] || {})
        const csvContent = [
          headers.join(','),
          ...csvData.map(row => headers.map(header => `"${row[header]}"`).join(','))
        ].join('\n')
        
        const blob = new Blob([csvContent], { type: 'text/csv' })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `expense-tracker-${new Date().toISOString().split('T')[0]}.csv`
        a.click()
        window.URL.revokeObjectURL(url)
      }
    }),
    {
      name: 'expense-tracker-storage',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        darkMode: state.darkMode,
        transactions: state.transactions,
        categories: state.categories,
        budgets: state.budgets,
      }),
    }
  )
)

export default useStore
