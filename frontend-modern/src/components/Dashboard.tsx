import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  CreditCard, 
  Link, 
  TrendingUp, 
  AlertCircle,
  CheckCircle,
  Clock
} from 'lucide-react'
import { useProviderStore } from '@/store/providerStore'
import LoadingSpinner from './LoadingSpinner'

export default function Dashboard() {
  const { 
    providers, 
    transactions, 
    isLoading, 
    fetchProviders, 
    fetchTransactions 
  } = useProviderStore()

  useEffect(() => {
    fetchProviders()
    fetchTransactions()
  }, [fetchProviders, fetchTransactions])

  const stats = [
    {
      name: 'Total Transactions',
      value: transactions.length,
      icon: CreditCard,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      name: 'Connected Providers',
      value: providers.filter(p => p.status === 'connected').length,
      icon: Link,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      name: 'Pending Approvals',
      value: transactions.filter(t => t.status === 'pending').length,
      icon: Clock,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100',
    },
    {
      name: 'Approved This Month',
      value: transactions.filter(t => t.status === 'approved').length,
      icon: CheckCircle,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
  ]

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-gradient-to-r from-wex-primary to-wex-secondary rounded-xl p-6 text-white"
      >
        <h1 className="text-3xl font-bold mb-2">
          Welcome to WEX Benefits Portal
        </h1>
        <p className="text-lg opacity-90">
          Connect your healthcare providers for seamless FSA substantiation
        </p>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <motion.div
              key={stat.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="card"
            >
              <div className="flex items-center">
                <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                  <Icon className={`h-6 w-6 ${stat.color}`} />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">
                    {stat.name}
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stat.value}
                  </p>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="card"
      >
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <a
            href="/connect"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-wex-primary hover:bg-gray-50 transition-colors"
          >
            <Link className="h-8 w-8 text-wex-primary mr-3" />
            <div>
              <h3 className="font-medium text-gray-900">Connect Provider</h3>
              <p className="text-sm text-gray-600">Link your healthcare provider</p>
            </div>
          </a>
          
          <a
            href="/transactions"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-wex-primary hover:bg-gray-50 transition-colors"
          >
            <CreditCard className="h-8 w-8 text-wex-primary mr-3" />
            <div>
              <h3 className="font-medium text-gray-900">View Transactions</h3>
              <p className="text-sm text-gray-600">Review your FSA transactions</p>
            </div>
          </a>
          
          <a
            href="/reports"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-wex-primary hover:bg-gray-50 transition-colors"
          >
            <TrendingUp className="h-8 w-8 text-wex-primary mr-3" />
            <div>
              <h3 className="font-medium text-gray-900">View Reports</h3>
              <p className="text-sm text-gray-600">Analyze your spending</p>
            </div>
          </a>
        </div>
      </motion.div>

      {/* Recent Transactions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.6 }}
        className="card"
      >
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Recent Transactions
        </h2>
        {transactions.length === 0 ? (
          <div className="text-center py-8">
            <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No transactions found</p>
            <p className="text-sm text-gray-500 mt-2">
              Connect a provider to see your transactions
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {transactions.slice(0, 5).map((transaction) => (
              <div
                key={transaction.id}
                className="flex items-center justify-between p-3 border border-gray-200 rounded-lg"
              >
                <div>
                  <p className="font-medium text-gray-900">
                    {transaction.providerName}
                  </p>
                  <p className="text-sm text-gray-600">
                    {transaction.description}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">
                    ${transaction.amount.toFixed(2)}
                  </p>
                  <span
                    className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                      transaction.status === 'approved'
                        ? 'bg-green-100 text-green-800'
                        : transaction.status === 'pending'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {transaction.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  )
}
