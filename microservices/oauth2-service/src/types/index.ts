// ========================================
// WEX OAuth2.0 Service - TypeScript Types
// ========================================

export interface OAuth2Config {
  clientId: string
  clientSecret: string
  redirectUri: string
  authorizationUrl: string
  tokenUrl: string
  scope: string[]
  responseType: 'code' | 'token'
  grantType: 'authorization_code' | 'client_credentials' | 'refresh_token'
}

export interface TokenSet {
  accessToken: string
  refreshToken?: string
  idToken?: string
  tokenType: 'Bearer' | 'Basic'
  expiresIn: number
  expiresAt: Date
  scope: string[]
  provider: string
}

export interface AuthUrl {
  url: string
  state: string
  codeVerifier?: string
  expiresAt: Date
}

export interface ValidationResult {
  valid: boolean
  userId?: string
  provider?: string
  scope?: string[]
  expiresAt?: Date
  error?: string
}

export interface ProviderConfig {
  id: string
  name: string
  type: 'mychart' | 'epic' | 'generic'
  config: OAuth2Config
  enabled: boolean
  createdAt: Date
  updatedAt: Date
}

export interface UserSession {
  userId: string
  provider: string
  tokens: TokenSet
  createdAt: Date
  lastAccessedAt: Date
  expiresAt: Date
}

// MyChart Sandbox specific types
export interface MyChartConfig extends OAuth2Config {
  sandboxUrl: string
  productionUrl: string
  environment: 'sandbox' | 'production'
}

export interface MyChartTokenResponse {
  access_token: string
  refresh_token?: string
  id_token?: string
  token_type: string
  expires_in: number
  scope: string
}

// Epic FHIR specific types
export interface EpicConfig extends OAuth2Config {
  fhirBaseUrl: string
  environment: 'sandbox' | 'production'
}

export interface EpicTokenResponse {
  access_token: string
  refresh_token?: string
  id_token?: string
  token_type: string
  expires_in: number
  scope: string
}

// Generic OAuth2.0 provider types
export interface GenericProviderConfig extends OAuth2Config {
  providerName: string
  customHeaders?: Record<string, string>
  customParams?: Record<string, string>
}

// Service interfaces
export interface OAuth2Service {
  // Provider management
  registerProvider(config: ProviderConfig): Promise<void>
  getProvider(providerId: string): Promise<ProviderConfig>
  listProviders(): Promise<ProviderConfig[]>
  updateProvider(providerId: string, config: Partial<ProviderConfig>): Promise<void>
  deleteProvider(providerId: string): Promise<void>

  // Authentication flow
  initiateAuth(providerId: string, userId?: string): Promise<AuthUrl>
  handleCallback(providerId: string, code: string, state: string): Promise<TokenSet>
  refreshToken(providerId: string, refreshToken: string): Promise<TokenSet>
  revokeToken(providerId: string, token: string): Promise<void>

  // Token management
  storeToken(userId: string, provider: string, tokens: TokenSet): Promise<void>
  retrieveToken(userId: string, provider: string): Promise<TokenSet | null>
  validateToken(token: string, provider: string): Promise<ValidationResult>
  revokeUserTokens(userId: string, provider: string): Promise<void>

  // Session management
  createSession(userId: string, provider: string, tokens: TokenSet): Promise<string>
  getSession(sessionId: string): Promise<UserSession | null>
  refreshSession(sessionId: string, tokens: TokenSet): Promise<void>
  destroySession(sessionId: string): Promise<void>
}

// Error types
export class OAuth2Error extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 400,
    public provider?: string
  ) {
    super(message)
    this.name = 'OAuth2Error'
  }
}

export class ProviderNotFoundError extends OAuth2Error {
  constructor(providerId: string) {
    super(`Provider not found: ${providerId}`, 'PROVIDER_NOT_FOUND', 404)
  }
}

export class InvalidTokenError extends OAuth2Error {
  constructor(message: string = 'Invalid token') {
    super(message, 'INVALID_TOKEN', 401)
  }
}

export class TokenExpiredError extends OAuth2Error {
  constructor(message: string = 'Token expired') {
    super(message, 'TOKEN_EXPIRED', 401)
  }
}

export class InvalidStateError extends OAuth2Error {
  constructor(message: string = 'Invalid state parameter') {
    super(message, 'INVALID_STATE', 400)
  }
}

export class ProviderError extends OAuth2Error {
  constructor(message: string, provider: string) {
    super(message, 'PROVIDER_ERROR', 502, provider)
  }
}

// API Response types
export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: {
    code: string
    message: string
    details?: any
  }
  timestamp: string
}

export interface AuthUrlResponse extends ApiResponse<AuthUrl> {}
export interface TokenResponse extends ApiResponse<TokenSet> {}
export interface ValidationResponse extends ApiResponse<ValidationResult> {}
export interface ProviderListResponse extends ApiResponse<ProviderConfig[]> {}
export interface ProviderResponse extends ApiResponse<ProviderConfig> {}
