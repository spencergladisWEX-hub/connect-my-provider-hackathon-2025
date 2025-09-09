import { motion } from 'framer-motion'
import { Link, CheckCircle, AlertCircle } from 'lucide-react'
import { useProviderStore } from '@/store/providerStore'
import LoadingSpinner from './LoadingSpinner'

export default function ProviderConnection() {
  const { providers, isLoading, connectProvider } = useProviderStore()

  const handleConnect = async (providerId: string) => {
    await connectProvider(providerId, {})
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Connect Your Provider
        </h1>
        <p className="text-lg text-gray-600">
          Link your healthcare providers for automatic FSA substantiation
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {providers.map((provider, index) => (
          <motion.div
            key={provider.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="card"
          >
            <div className="text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                <Link className="h-8 w-8 text-gray-600" />
              </div>
              
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {provider.name}
              </h3>
              
              <p className="text-sm text-gray-600 mb-4">
                {provider.type.charAt(0).toUpperCase() + provider.type.slice(1)} Provider
              </p>
              
              <div className="mb-4">
                <span
                  className={`inline-flex px-3 py-1 text-sm font-medium rounded-full ${
                    provider.status === 'connected'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {provider.status === 'connected' ? (
                    <>
                      <CheckCircle className="h-4 w-4 mr-1" />
                      Connected
                    </>
                  ) : (
                    <>
                      <AlertCircle className="h-4 w-4 mr-1" />
                      Disconnected
                    </>
                  )}
                </span>
              </div>
              
              <button
                onClick={() => handleConnect(provider.id)}
                disabled={isLoading || provider.status === 'connected'}
                className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <LoadingSpinner size="sm" color="text-white" />
                ) : provider.status === 'connected' ? (
                  'Connected'
                ) : (
                  'Connect Provider'
                )}
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
