import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useAuthStore } from '@/store/authStore'

// Mock localStorage
const mockLocalStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
}

Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage,
})

describe('AuthStore', () => {
  beforeEach(() => {
    // Reset store state
    useAuthStore.setState({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
    })
    
    // Clear all mocks
    vi.clearAllMocks()
  })

  it('should have initial state', () => {
    const state = useAuthStore.getState()
    
    expect(state.user).toBeNull()
    expect(state.token).toBeNull()
    expect(state.isAuthenticated).toBe(false)
    expect(state.isLoading).toBe(false)
    expect(state.error).toBeNull()
  })

  it('should login successfully', async () => {
    const { login } = useAuthStore.getState()
    
    await login('test@example.com', 'password123')
    
    const state = useAuthStore.getState()
    expect(state.isAuthenticated).toBe(true)
    expect(state.user).toBeDefined()
    expect(state.user?.email).toBe('test@example.com')
    expect(state.token).toBe('mock-jwt-token')
    expect(state.isLoading).toBe(false)
    expect(state.error).toBeNull()
  })

  it('should handle login error', async () => {
    const { login } = useAuthStore.getState()
    
    // Mock a failed login
    vi.spyOn(global, 'setTimeout').mockImplementation((callback) => {
      throw new Error('Login failed')
    })
    
    await login('invalid@example.com', 'wrongpassword')
    
    const state = useAuthStore.getState()
    expect(state.isAuthenticated).toBe(false)
    expect(state.user).toBeNull()
    expect(state.isLoading).toBe(false)
    expect(state.error).toBe('Login failed')
  })

  it('should logout successfully', () => {
    // First login
    useAuthStore.setState({
      user: { id: '1', email: 'test@example.com', name: 'Test User', role: 'user', createdAt: '', updatedAt: '' },
      token: 'mock-token',
      isAuthenticated: true,
    })
    
    const { logout } = useAuthStore.getState()
    logout()
    
    const state = useAuthStore.getState()
    expect(state.user).toBeNull()
    expect(state.token).toBeNull()
    expect(state.isAuthenticated).toBe(false)
    expect(state.error).toBeNull()
  })

  it('should register successfully', async () => {
    const { register } = useAuthStore.getState()
    
    await register('John Doe', 'john@example.com', 'password123')
    
    const state = useAuthStore.getState()
    expect(state.isAuthenticated).toBe(true)
    expect(state.user).toBeDefined()
    expect(state.user?.name).toBe('John Doe')
    expect(state.user?.email).toBe('john@example.com')
    expect(state.token).toBe('mock-jwt-token')
    expect(state.isLoading).toBe(false)
    expect(state.error).toBeNull()
  })

  it('should clear error', () => {
    useAuthStore.setState({ error: 'Some error' })
    
    const { clearError } = useAuthStore.getState()
    clearError()
    
    const state = useAuthStore.getState()
    expect(state.error).toBeNull()
  })

  it('should handle refresh token', async () => {
    useAuthStore.setState({ token: 'existing-token' })
    
    const { refreshToken } = useAuthStore.getState()
    await refreshToken()
    
    const state = useAuthStore.getState()
    expect(state.isLoading).toBe(false)
  })

  it('should handle refresh token failure', async () => {
    useAuthStore.setState({ token: 'existing-token' })
    
    // Mock a failed refresh
    vi.spyOn(global, 'setTimeout').mockImplementation((callback) => {
      throw new Error('Token refresh failed')
    })
    
    const { refreshToken } = useAuthStore.getState()
    await refreshToken()
    
    const state = useAuthStore.getState()
    expect(state.isAuthenticated).toBe(false)
    expect(state.user).toBeNull()
    expect(state.token).toBeNull()
    expect(state.error).toBe('Token refresh failed')
  })
})
