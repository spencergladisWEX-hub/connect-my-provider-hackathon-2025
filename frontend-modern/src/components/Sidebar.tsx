import { motion } from 'framer-motion'
import { 
  Home, 
  CreditCard, 
  Link, 
  Settings, 
  BarChart3,
  FileText,
  Shield
} from 'lucide-react'

const navigation = [
  { name: 'Dashboard', href: '/', icon: Home },
  { name: 'Transactions', href: '/transactions', icon: CreditCard },
  { name: 'Connect Provider', href: '/connect', icon: Link },
  { name: 'Reports', href: '/reports', icon: BarChart3 },
  { name: 'Documents', href: '/documents', icon: FileText },
  { name: 'Security', href: '/security', icon: Shield },
  { name: 'Settings', href: '/settings', icon: Settings },
]

export default function Sidebar() {
  return (
    <motion.aside
      initial={{ x: -250 }}
      animate={{ x: 0 }}
      transition={{ duration: 0.5 }}
      className="w-64 bg-white shadow-wex border-r border-gray-200 min-h-screen"
    >
      <nav className="mt-8 px-4">
        <ul className="space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon
            return (
              <li key={item.name}>
                <a
                  href={item.href}
                  className="group flex items-center px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-100 hover:text-wex-primary transition-colors"
                >
                  <Icon className="mr-3 h-5 w-5 text-gray-400 group-hover:text-wex-primary transition-colors" />
                  {item.name}
                </a>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* Provider Status */}
      <div className="mt-8 px-4">
        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="text-sm font-medium text-gray-900 mb-2">
            Provider Status
          </h3>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-600">Trellis Healthcare</span>
              <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full">
                Disconnected
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-600">Downtown Dental</span>
              <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full">
                Disconnected
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.aside>
  )
}
