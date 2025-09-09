// ========================================
// WEX Benefits Portal - TypeScript Types
// ========================================

export interface User {
  id: string
  email: string
  name: string
  role: 'admin' | 'user'
  createdAt: string
  updatedAt: string
}

export interface Provider {
  id: string
  name: string
  type: 'healthcare' | 'dental' | 'vision' | 'pharmacy'
  status: 'connected' | 'disconnected' | 'pending'
  lastSync: string
  logo?: string
  website?: string
}

export interface Transaction {
  id: string
  providerId: string
  providerName: string
  amount: number
  date: string
  description: string
  status: 'pending' | 'approved' | 'rejected' | 'verified'
  category: 'medical' | 'dental' | 'vision' | 'pharmacy'
  eobId?: string
  fhirId?: string
  createdAt: string
  updatedAt: string
}

export interface EOBData {
  id: string
  patientId: string
  providerId: string
  total: number
  patientResponsibility: number
  insurancePaid: number
  dateOfService: string
  diagnosis: string[]
  procedures: Procedure[]
  status: 'active' | 'cancelled' | 'entered-in-error'
}

export interface Procedure {
  code: string
  display: string
  quantity: number
  unitPrice: number
  total: number
}

export interface FHIRPatient {
  resourceType: 'Patient'
  id: string
  name: Array<{
    use: string
    family: string
    given: string[]
  }>
  birthDate: string
  gender: 'male' | 'female' | 'other' | 'unknown'
  address?: Array<{
    use: string
    line: string[]
    city: string
    state: string
    postalCode: string
    country: string
  }>
}

export interface FHIRExplanationOfBenefit {
  resourceType: 'ExplanationOfBenefit'
  id: string
  status: 'active' | 'cancelled' | 'draft' | 'entered-in-error'
  type: {
    coding: Array<{
      system: string
      code: string
      display: string
    }>
  }
  patient: {
    reference: string
  }
  insurer: {
    reference: string
  }
  provider: {
    reference: string
  }
  total: Array<{
    category: {
      coding: Array<{
        system: string
        code: string
        display: string
      }>
    }
    amount: {
      value: number
      currency: string
    }
  }>
  item: Array<{
    sequence: number
    productOrService: {
      coding: Array<{
        system: string
        code: string
        display: string
      }>
    }
    quantity: {
      value: number
      unit: string
    }
    unitPrice: {
      value: number
      currency: string
    }
    net: {
      value: number
      currency: string
    }
  }>
}

export interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
}

export interface ProviderState {
  providers: Provider[]
  selectedProvider: Provider | null
  isConnected: boolean
  isLoading: boolean
  error: string | null
}

export interface TransactionState {
  transactions: Transaction[]
  selectedTransaction: Transaction | null
  isLoading: boolean
  error: string | null
  filters: {
    status?: string
    category?: string
    dateRange?: {
      start: string
      end: string
    }
  }
}

export interface ApiResponse<T> {
  data: T
  message: string
  success: boolean
  timestamp: string
}

export interface ApiError {
  message: string
  code: string
  details?: any
  timestamp: string
}

export interface PaginationParams {
  page: number
  limit: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
    hasNext: boolean
    hasPrev: boolean
  }
}

// Form Types
export interface LoginForm {
  email: string
  password: string
}

export interface RegisterForm {
  name: string
  email: string
  password: string
  confirmPassword: string
}

export interface ProviderConnectionForm {
  providerId: string
  credentials: {
    username?: string
    password?: string
    apiKey?: string
  }
}

// Component Props Types
export interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  color?: string
  className?: string
}

export interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  loading?: boolean
  children: React.ReactNode
  onClick?: () => void
  className?: string
  type?: 'button' | 'submit' | 'reset'
}

export interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl'
}

export interface TableColumn<T> {
  key: keyof T
  label: string
  sortable?: boolean
  render?: (value: any, item: T) => React.ReactNode
}

export interface TableProps<T> {
  data: T[]
  columns: TableColumn<T>[]
  loading?: boolean
  pagination?: PaginationParams
  onSort?: (key: keyof T, order: 'asc' | 'desc') => void
  onPageChange?: (page: number) => void
}
