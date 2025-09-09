import { 
  OAuth2Service as IOAuth2Service,
  ProviderConfig, 
  TokenSet, 
  AuthUrl, 
  ValidationResult, 
  UserSession,
  OAuth2Error,
  ProviderNotFoundError,
  InvalidTokenError,
  TokenExpiredError
} from '@/types'
import { MyChartProvider } from '@/providers/mychart'
import { TokenManager } from '@/token-manager/TokenManager'
import { SessionManager } from '@/token-manager/SessionManager'
import { TokenValidator } from '@/validation/TokenValidator'
import { v4 as uuidv4 } from 'uuid'

export class OAuth2Service implements IOAuth2Service {
  private providers: Map<string, ProviderConfig> = new Map()
  private providerInstances: Map<string, any> = new Map()
  private tokenManager: TokenManager
  private sessionManager: SessionManager
  private tokenValidator: TokenValidator

  constructor() {
    this.tokenManager = new TokenManager()
    this.sessionManager = new SessionManager()
    this.tokenValidator = new TokenValidator()
  }

  async registerProvider(config: ProviderConfig): Promise<void> {
    this.providers.set(config.id, config)
    
    // Create provider instance based on type
    switch (config.type) {
      case 'mychart':
        this.providerInstances.set(config.id, new MyChartProvider(config as any))
        break
      case 'epic':
        // TODO: Implement Epic provider
        break
      case 'generic':
        // TODO: Implement generic provider
        break
      default:
        throw new OAuth2Error(`Unsupported provider type: ${config.type}`, 'UNSUPPORTED_PROVIDER')
    }
  }

  async getProvider(providerId: string): Promise<ProviderConfig> {
    const provider = this.providers.get(providerId)
    if (!provider) {
      throw new ProviderNotFoundError(providerId)
    }
    return provider
  }

  async listProviders(): Promise<ProviderConfig[]> {
    return Array.from(this.providers.values())
  }

  async updateProvider(providerId: string, config: Partial<ProviderConfig>): Promise<void> {
    const existingProvider = this.providers.get(providerId)
    if (!existingProvider) {
      throw new ProviderNotFoundError(providerId)
    }

    const updatedProvider = { ...existingProvider, ...config, updatedAt: new Date() }
    this.providers.set(providerId, updatedProvider)
    
    // Recreate provider instance
    await this.registerProvider(updatedProvider)
  }

  async deleteProvider(providerId: string): Promise<void> {
    if (!this.providers.has(providerId)) {
      throw new ProviderNotFoundError(providerId)
    }
    
    this.providers.delete(providerId)
    this.providerInstances.delete(providerId)
  }

  async initiateAuth(providerId: string, userId?: string): Promise<AuthUrl> {
    const provider = await this.getProvider(providerId)
    const providerInstance = this.providerInstances.get(providerId)
    
    if (!providerInstance) {
      throw new ProviderNotFoundError(providerId)
    }

    return await providerInstance.generateAuthUrl(userId)
  }

  async handleCallback(providerId: string, code: string, state: string): Promise<TokenSet> {
    const provider = await this.getProvider(providerId)
    const providerInstance = this.providerInstances.get(providerId)
    
    if (!providerInstance) {
      throw new ProviderNotFoundError(providerId)
    }

    // TODO: Validate state parameter
    // const isValidState = await this.validateState(state)
    // if (!isValidState) {
    //   throw new InvalidStateError('Invalid state parameter')
    // }

    return await providerInstance.exchangeCodeForTokens(code, '', state)
  }

  async refreshToken(providerId: string, refreshToken: string): Promise<TokenSet> {
    const provider = await this.getProvider(providerId)
    const providerInstance = this.providerInstances.get(providerId)
    
    if (!providerInstance) {
      throw new ProviderNotFoundError(providerId)
    }

    return await providerInstance.refreshAccessToken(refreshToken)
  }

  async revokeToken(providerId: string, token: string): Promise<void> {
    const provider = await this.getProvider(providerId)
    const providerInstance = this.providerInstances.get(providerId)
    
    if (!providerInstance) {
      throw new ProviderNotFoundError(providerId)
    }

    await providerInstance.revokeToken(token)
  }

  async storeToken(userId: string, provider: string, tokens: TokenSet): Promise<void> {
    await this.tokenManager.storeToken(userId, provider, tokens)
  }

  async retrieveToken(userId: string, provider: string): Promise<TokenSet | null> {
    return await this.tokenManager.retrieveToken(userId, provider)
  }

  async validateToken(token: string, provider: string): Promise<ValidationResult> {
    return await this.tokenValidator.validateToken(token, provider)
  }

  async revokeUserTokens(userId: string, provider: string): Promise<void> {
    await this.tokenManager.revokeUserTokens(userId, provider)
  }

  async createSession(userId: string, provider: string, tokens: TokenSet): Promise<string> {
    const sessionId = uuidv4()
    const session: UserSession = {
      userId,
      provider,
      tokens,
      createdAt: new Date(),
      lastAccessedAt: new Date(),
      expiresAt: tokens.expiresAt
    }
    
    await this.sessionManager.createSession(sessionId, session)
    return sessionId
  }

  async getSession(sessionId: string): Promise<UserSession | null> {
    return await this.sessionManager.getSession(sessionId)
  }

  async refreshSession(sessionId: string, tokens: TokenSet): Promise<void> {
    const session = await this.sessionManager.getSession(sessionId)
    if (!session) {
      throw new OAuth2Error('Session not found', 'SESSION_NOT_FOUND', 404)
    }

    session.tokens = tokens
    session.lastAccessedAt = new Date()
    session.expiresAt = tokens.expiresAt

    await this.sessionManager.updateSession(sessionId, session)
  }

  async destroySession(sessionId: string): Promise<void> {
    await this.sessionManager.destroySession(sessionId)
  }
}
