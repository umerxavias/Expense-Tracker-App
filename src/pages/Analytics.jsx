import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Area,
  AreaChart
} from 'recharts'
import { 
  TrendingUp, 
  TrendingDown, 
  Calendar,
  Filter,
  Download,
  DollarSign,
  Target,
  AlertTriangle
} from 'lucide-react'
import { format, startOfMonth, endOfMonth, eachMonthOfInterval, subMonths } from 'date-fns'
import useStore from '../store/useStore'
import Card from '../components/UI/Card'
import Button from '../components/UI/Button'
import Select from '../components/UI/Select'

const Analytics = () => {
  const { 
    transactions, 
    categories, 
    budgets,
    getTotalIncome, 
    getTotalExpenses,
    getBalance,
    exportToCSV,
    exportToPDF
  } = useStore()
  
  const [timeRange, setTimeRange] = useState('6months')
  const [selectedCategory, setSelectedCategory] = useState('all')

  const timeRangeOptions = [
    { value: '3months', label: 'Last 3 Months' },
    { value: '6months', label: 'Last 6 Months' },
    { value: '1year', label: 'Last Year' },
    { value: 'all', label: 'All Time' }
  ]

  const categoryOptions = [
    { value: 'all', label: 'All Categories' },
    ...categories.map(cat => ({ value: cat.id, label: cat.name }))
  ]

  // Filter transactions based on time range and category
  const filteredTransactions = useMemo(() => {
    let filtered = [...transactions]
    
    // Filter by time range
    if (timeRange !== 'all') {
      const months = timeRange === '3months' ? 3 : timeRange === '6months' ? 6 : 12
      const cutoffDate = subMonths(new Date(), months)
      filtered = filtered.filter(t => new Date(t.date) >= cutoffDate)
    }
    
    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(t => t.categoryId === selectedCategory)
    }
    
    return filtered
  }, [transactions, timeRange, selectedCategory])

  // Monthly trend data
  const monthlyTrendData = useMemo(() => {
    const months = timeRange === '3months' ? 3 : timeRange === '6months' ? 6 : 12
    const startDate = subMonths(new Date(), months)
    const monthsArray = eachMonthOfInterval({
      start: startDate,
      end: new Date()
    })

    return monthsArray.map(month => {
      const monthStart = startOfMonth(month)
      const monthEnd = endOfMonth(month)
      
      const monthTransactions = filteredTransactions.filter(t => {
        const transactionDate = new Date(t.date)
        return transactionDate >= monthStart && transactionDate <= monthEnd
      })
      
      const income = monthTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0)
      
      const expenses = monthTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0)
      
      return {
        month: format(month, 'MMM yyyy'),
        income,
        expenses,
        net: income - expenses
      }
    })
  }, [filteredTransactions, timeRange])

  // Category breakdown data
  const categoryBreakdownData = useMemo(() => {
    const categoryTotals = {}
    
    filteredTransactions
      .filter(t => t.type === 'expense')
      .forEach(transaction => {
        const categoryId = transaction.categoryId
        if (!categoryTotals[categoryId]) {
          categoryTotals[categoryId] = 0
        }
        categoryTotals[categoryId] += transaction.amount
      })
    
    return categories
      .filter(cat => categoryTotals[cat.id] > 0)
      .map(cat => ({
        name: cat.name,
        value: categoryTotals[cat.id],
        color: cat.color,
        icon: cat.icon
      }))
      .sort((a, b) => b.value - a.value)
  }, [filteredTransactions, categories])

  // Income vs Expense comparison
  const incomeVsExpenseData = useMemo(() => {
    const totalIncome = filteredTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0)
    
    const totalExpenses = filteredTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0)
    
    return [
      { name: 'Income', value: totalIncome, color: '#22c55e' },
      { name: 'Expenses', value: totalExpenses, color: '#ef4444' }
    ]
  }, [filteredTransactions])

  // Daily spending pattern
  const dailySpendingData = useMemo(() => {
    const dailyTotals = {}
    
    filteredTransactions
      .filter(t => t.type === 'expense')
      .forEach(transaction => {
        const day = format(new Date(transaction.date), 'yyyy-MM-dd')
        if (!dailyTotals[day]) {
          dailyTotals[day] = 0
        }
        dailyTotals[day] += transaction.amount
      })
    
    return Object.entries(dailyTotals)
      .map(([date, amount]) => ({
        date,
        amount,
        formattedDate: format(new Date(date), 'MMM dd')
      }))
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .slice(-30) // Last 30 days
  }, [filteredTransactions])

  // Budget analysis
  const budgetAnalysis = useMemo(() => {
    return budgets.map(budget => {
      const categoryExpenses = filteredTransactions
        .filter(t => t.type === 'expense' && t.categoryId === budget.categoryId)
        .reduce((sum, t) => sum + t.amount, 0)
      
      const category = categories.find(c => c.id === budget.categoryId)
      const percentage = budget.amount > 0 ? (categoryExpenses / budget.amount) * 100 : 0
      
      return {
        ...budget,
        categoryName: category?.name || 'Unknown',
        categoryIcon: category?.icon || '💰',
        categoryColor: category?.color || '#3b82f6',
        spent: categoryExpenses,
        remaining: Math.max(0, budget.amount - categoryExpenses),
        percentage,
        status: percentage > 100 ? 'over' : percentage > 80 ? 'warning' : 'good'
      }
    })
  }, [budgets, filteredTransactions, categories])

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount)
  }

  const totalIncome = filteredTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0)
  
  const totalExpenses = filteredTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0)
  
  const netIncome = totalIncome - totalExpenses
  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome) * 100 : 0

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
            Analytics
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Detailed insights into your financial patterns
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={exportToCSV}
            icon={<Download className="h-4 w-4" />}
          >
            Export CSV
          </Button>
          <Button
            variant="outline"
            onClick={exportToPDF}
            icon={<Download className="h-4 w-4" />}
          >
            Export PDF
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-48">
            <Select
              label="Time Range"
              value={timeRange}
              onChange={setTimeRange}
              options={timeRangeOptions}
            />
          </div>
          <div className="flex-1 min-w-48">
            <Select
              label="Category"
              value={selectedCategory}
              onChange={setSelectedCategory}
              options={categoryOptions}
            />
          </div>
        </div>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Net Income
                </p>
                <p className={`text-2xl font-bold mt-1 ${
                  netIncome >= 0 ? 'text-success-600' : 'text-danger-600'
                }`}>
                  {formatCurrency(netIncome)}
                </p>
              </div>
              <div className={`p-3 rounded-lg ${
                netIncome >= 0 ? 'bg-success-50 dark:bg-success-900/20' : 'bg-danger-50 dark:bg-danger-900/20'
              }`}>
                <DollarSign className={`h-6 w-6 ${
                  netIncome >= 0 ? 'text-success-500' : 'text-danger-500'
                }`} />
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Savings Rate
                </p>
                <p className={`text-2xl font-bold mt-1 ${
                  savingsRate >= 20 ? 'text-success-600' : 
                  savingsRate >= 10 ? 'text-warning-600' : 'text-danger-600'
                }`}>
                  {savingsRate.toFixed(1)}%
                </p>
              </div>
              <div className={`p-3 rounded-lg ${
                savingsRate >= 20 ? 'bg-success-50 dark:bg-success-900/20' : 
                savingsRate >= 10 ? 'bg-warning-50 dark:bg-warning-900/20' : 'bg-danger-50 dark:bg-danger-900/20'
              }`}>
                <Target className={`h-6 w-6 ${
                  savingsRate >= 20 ? 'text-success-500' : 
                  savingsRate >= 10 ? 'text-warning-500' : 'text-danger-500'
                }`} />
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.3 }}
        >
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Avg Daily Spending
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">
                  {formatCurrency(dailySpendingData.length > 0 ? 
                    dailySpendingData.reduce((sum, d) => sum + d.amount, 0) / dailySpendingData.length : 0
                  )}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-primary-50 dark:bg-primary-900/20">
                <Calendar className="h-6 w-6 text-primary-500" />
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.4 }}
        >
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Transactions
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">
                  {filteredTransactions.length}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-secondary-50 dark:bg-secondary-900/20">
                <Filter className="h-6 w-6 text-secondary-500" />
              </div>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Trend */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Card>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Monthly Trend
            </h3>
            {monthlyTrendData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={monthlyTrendData}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis 
                    dataKey="month" 
                    className="text-xs"
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis 
                    className="text-xs"
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => `$${value}`}
                  />
                  <Tooltip 
                    formatter={(value) => [formatCurrency(value), '']}
                    labelFormatter={(label) => `Month: ${label}`}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="income" 
                    stackId="1"
                    stroke="#22c55e" 
                    fill="#22c55e"
                    fillOpacity={0.6}
                    name="Income"
                  />
                  <Area 
                    type="monotone" 
                    dataKey="expenses" 
                    stackId="2"
                    stroke="#ef4444" 
                    fill="#ef4444"
                    fillOpacity={0.6}
                    name="Expenses"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-300 flex items-center justify-center text-gray-500">
                No data available for selected period
              </div>
            )}
          </Card>
        </motion.div>

        {/* Income vs Expenses */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <Card>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Income vs Expenses
            </h3>
            {incomeVsExpenseData.some(d => d.value > 0) ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={incomeVsExpenseData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={120}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {incomeVsExpenseData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-300 flex items-center justify-center text-gray-500">
                No data available
              </div>
            )}
          </Card>
        </motion.div>
      </div>

      {/* Category Breakdown */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
      >
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            Expense Breakdown by Category
          </h3>
          {categoryBreakdownData.length > 0 ? (
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={categoryBreakdownData} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis 
                  type="number"
                  className="text-xs"
                  tick={{ fontSize: 12 }}
                  tickFormatter={(value) => `$${value}`}
                />
                <YAxis 
                  type="category"
                  dataKey="name"
                  className="text-xs"
                  tick={{ fontSize: 12 }}
                  width={100}
                />
                <Tooltip 
                  formatter={(value) => [formatCurrency(value), 'Amount']}
                />
                <Bar 
                  dataKey="value" 
                  fill="#3b82f6"
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-400 flex items-center justify-center text-gray-500">
              No expense data available
            </div>
          )}
        </Card>
      </motion.div>

      {/* Budget Analysis */}
      {budgetAnalysis.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
        >
          <Card>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Budget Analysis
            </h3>
            <div className="space-y-4">
              {budgetAnalysis.map((budget) => (
                <div key={budget.id} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-10 h-10 rounded-lg flex items-center justify-center text-lg"
                        style={{ backgroundColor: budget.categoryColor + '20' }}
                      >
                        {budget.categoryIcon}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-gray-100">
                          {budget.categoryName}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {formatCurrency(budget.spent)} of {formatCurrency(budget.amount)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {budget.status === 'over' && (
                        <AlertTriangle className="h-5 w-5 text-danger-500" />
                      )}
                      <span className={`text-sm font-medium ${
                        budget.status === 'over' ? 'text-danger-600' :
                        budget.status === 'warning' ? 'text-warning-600' :
                        'text-success-600'
                      }`}>
                        {budget.percentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                  
                  <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full transition-all duration-300 ${
                        budget.status === 'over' ? 'bg-danger-500' :
                        budget.status === 'warning' ? 'bg-warning-500' :
                        'bg-success-500'
                      }`}
                      style={{ width: `${Math.min(100, budget.percentage)}%` }}
                    />
                  </div>
                  
                  <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-2">
                    <span>Spent: {formatCurrency(budget.spent)}</span>
                    <span>
                      {budget.remaining > 0 ? 
                        `Remaining: ${formatCurrency(budget.remaining)}` :
                        `Over budget: ${formatCurrency(Math.abs(budget.remaining))}`
                      }
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      )}
    </motion.div>
  )
}

export default Analytics
