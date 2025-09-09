import { create } from 'zustand'
import { ProviderState, Provider, Transaction } from '@/types'

interface ProviderStore extends ProviderState {
  transactions: Transaction[]
  connectProvider: (providerId: string, credentials: any) => Promise<void>
  disconnectProvider: (providerId: string) => Promise<void>
  fetchProviders: () => Promise<void>
  fetchTransactions: (providerId?: string) => Promise<void>
  selectProvider: (provider: Provider | null) => void
  clearError: () => void
}

export const useProviderStore = create<ProviderStore>((set, get) => ({
  providers: [],
  selectedProvider: null,
  isConnected: false,
  isLoading: false,
  error: null,
  transactions: [],

  connectProvider: async (providerId: string, credentials: any) => {
    set({ isLoading: true, error: null })
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Mock provider connection
      const providers = get().providers.map(provider =>
        provider.id === providerId
          ? { ...provider, status: 'connected' as const, lastSync: new Date().toISOString() }
          : provider
      )
      
      set({
        providers,
        isConnected: true,
        isLoading: false,
        error: null,
      })
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to connect provider',
      })
    }
  },

  disconnectProvider: async (providerId: string) => {
    set({ isLoading: true, error: null })
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      const providers = get().providers.map(provider =>
        provider.id === providerId
          ? { ...provider, status: 'disconnected' as const }
          : provider
      )
      
      set({
        providers,
        isConnected: providers.some(p => p.status === 'connected'),
        isLoading: false,
        error: null,
      })
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to disconnect provider',
      })
    }
  },

  fetchProviders: async () => {
    set({ isLoading: true, error: null })
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Mock providers data
      const providers: Provider[] = [
        {
          id: '1',
          name: 'Trellis Healthcare',
          type: 'healthcare',
          status: 'disconnected',
          lastSync: new Date(Date.now() - 86400000).toISOString(),
          logo: '/logos/trellis.png',
          website: 'https://trellishealthcare.com',
        },
        {
          id: '2',
          name: 'Downtown Dental Associates',
          type: 'dental',
          status: 'disconnected',
          lastSync: new Date(Date.now() - 172800000).toISOString(),
          logo: '/logos/downtown-dental.png',
          website: 'https://downtowndental.com',
        },
        {
          id: '3',
          name: 'Vision Care Center',
          type: 'vision',
          status: 'disconnected',
          lastSync: new Date(Date.now() - 259200000).toISOString(),
          logo: '/logos/vision-care.png',
          website: 'https://visioncarecenter.com',
        },
      ]
      
      set({
        providers,
        isConnected: providers.some(p => p.status === 'connected'),
        isLoading: false,
        error: null,
      })
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to fetch providers',
      })
    }
  },

  fetchTransactions: async (providerId?: string) => {
    set({ isLoading: true, error: null })
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Mock transactions data
      const transactions: Transaction[] = [
        {
          id: '1',
          providerId: '2',
          providerName: 'Downtown Dental Associates',
          amount: 150.00,
          date: new Date().toISOString(),
          description: 'Dental cleaning and examination',
          status: 'pending',
          category: 'dental',
          eobId: 'EOB-001',
          fhirId: 'fhir-001',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: '2',
          providerId: '1',
          providerName: 'Trellis Healthcare',
          amount: 75.00,
          date: new Date(Date.now() - 86400000).toISOString(),
          description: 'Primary care visit',
          status: 'approved',
          category: 'medical',
          eobId: 'EOB-002',
          fhirId: 'fhir-002',
          createdAt: new Date(Date.now() - 86400000).toISOString(),
          updatedAt: new Date(Date.now() - 3600000).toISOString(),
        },
      ]
      
      const filteredTransactions = providerId
        ? transactions.filter(t => t.providerId === providerId)
        : transactions
      
      set({
        transactions: filteredTransactions,
        isLoading: false,
        error: null,
      })
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to fetch transactions',
      })
    }
  },

  selectProvider: (provider: Provider | null) => {
    set({ selectedProvider: provider })
  },

  clearError: () => {
    set({ error: null })
  },
}))
