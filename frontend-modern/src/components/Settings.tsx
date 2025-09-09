import { motion } from 'framer-motion'
import { Settings as SettingsIcon, User, Bell, Shield, Database } from 'lucide-react'

export default function Settings() {
  const settingsSections = [
    {
      title: 'Profile',
      icon: User,
      description: 'Manage your personal information',
      href: '/settings/profile',
    },
    {
      title: 'Notifications',
      icon: Bell,
      description: 'Configure notification preferences',
      href: '/settings/notifications',
    },
    {
      title: 'Security',
      icon: Shield,
      description: 'Password and security settings',
      href: '/settings/security',
    },
    {
      title: 'Data & Privacy',
      icon: Database,
      description: 'Manage your data and privacy',
      href: '/settings/privacy',
    },
  ]

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Settings
        </h1>
        <p className="text-lg text-gray-600">
          Manage your account preferences and security settings
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {settingsSections.map((section, index) => {
          const Icon = section.icon
          return (
            <motion.a
              key={section.title}
              href={section.href}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="card hover:shadow-wex-lg transition-shadow cursor-pointer"
            >
              <div className="flex items-start">
                <div className="p-3 bg-wex-primary/10 rounded-lg mr-4">
                  <Icon className="h-6 w-6 text-wex-primary" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">
                    {section.title}
                  </h3>
                  <p className="text-gray-600">
                    {section.description}
                  </p>
                </div>
              </div>
            </motion.a>
          )
        })}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="card"
      >
        <div className="flex items-center mb-4">
          <SettingsIcon className="h-6 w-6 text-wex-primary mr-3" />
          <h2 className="text-xl font-semibold text-gray-900">
            System Information
          </h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="label">Application Version</label>
            <p className="text-sm text-gray-600">v1.0.0</p>
          </div>
          <div>
            <label className="label">Last Updated</label>
            <p className="text-sm text-gray-600">
              {new Date().toLocaleDateString()}
            </p>
          </div>
          <div>
            <label className="label">Environment</label>
            <p className="text-sm text-gray-600">Development</p>
          </div>
          <div>
            <label className="label">API Version</label>
            <p className="text-sm text-gray-600">v1.0.0</p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
