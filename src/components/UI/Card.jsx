import { motion } from 'framer-motion'
import { forwardRef } from 'react'

const Card = forwardRef(({ 
  children, 
  className = '', 
  hover = true,
  gradient = false,
  padding = 'md',
  ...props 
}, ref) => {
  const baseClasses = 'rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm'
  
  const backgroundClasses = gradient 
    ? 'card-gradient' 
    : 'bg-white dark:bg-gray-800'
  
  const paddingClasses = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8'
  }
  
  const hoverClasses = hover 
    ? 'hover:shadow-lg hover:-translate-y-1 transition-all duration-200' 
    : ''
  
  const classes = `${baseClasses} ${backgroundClasses} ${paddingClasses[padding]} ${hoverClasses} ${className}`
  
  return (
    <motion.div
      ref={ref}
      className={classes}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      {...props}
    >
      {children}
    </motion.div>
  )
})

Card.displayName = 'Card'

export default Card
