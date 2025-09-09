import { Routes, Route } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuthStore } from '@/store/authStore'
import { useProviderStore } from '@/store/providerStore'
import Layout from '@/components/Layout'
import Dashboard from '@/components/Dashboard'
import ProviderConnection from '@/components/ProviderConnection'
import Transactions from '@/components/Transactions'
import Settings from '@/components/Settings'
import LoadingSpinner from '@/components/LoadingSpinner'

function App() {
  const { isAuthenticated, isLoading } = useAuthStore()
  const { isConnected } = useProviderStore()

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen"
    >
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/connect" element={<ProviderConnection />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </Layout>
    </motion.div>
  )
}

export default App
