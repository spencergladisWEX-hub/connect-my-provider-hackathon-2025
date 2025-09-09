import { OAuth2Config, TokenSet, AuthUrl, MyChartConfig, MyChartTokenResponse } from '@/types'
import { OAuth2Error, ProviderError } from '@/types'
import axios from 'axios'
import { randomBytes } from 'crypto'
import { URLSearchParams } from 'url'

export class MyChartProvider {
  private config: MyChartConfig

  constructor(config: MyChartConfig) {
    this.config = config
  }

  /**
   * Generate authorization URL for MyChart Sandbox
   */
  async generateAuthUrl(userId?: string): Promise<AuthUrl> {
    try {
      const state = this.generateState()
      const codeVerifier = this.generateCodeVerifier()
      const codeChallenge = this.generateCodeChallenge(codeVerifier)

      const params = new URLSearchParams({
        response_type: this.config.responseType,
        client_id: this.config.clientId,
        redirect_uri: this.config.redirectUri,
        scope: this.config.scope.join(' '),
        state,
        code_challenge: codeChallenge,
        code_challenge_method: 'S256',
        ...(userId && { user_id: userId })
      })

      const authUrl = `${this.getBaseUrl()}/oauth2/authorize?${params.toString()}`

      return {
        url: authUrl,
        state,
        codeVerifier,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000) // 10 minutes
      }
    } catch (error) {
      throw new ProviderError(
        `Failed to generate MyChart auth URL: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'mychart'
      )
    }
  }

  /**
   * Exchange authorization code for tokens
   */
  async exchangeCodeForTokens(
    code: string,
    codeVerifier: string,
    state: string
  ): Promise<TokenSet> {
    try {
      const tokenUrl = `${this.getBaseUrl()}/oauth2/token`
      
      const params = new URLSearchParams({
        grant_type: this.config.grantType,
        client_id: this.config.clientId,
        client_secret: this.config.clientSecret,
        code,
        redirect_uri: this.config.redirectUri,
        code_verifier: codeVerifier
      })

      const response = await axios.post<MyChartTokenResponse>(tokenUrl, params, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Accept': 'application/json'
        }
      })

      const tokenData = response.data
      const expiresAt = new Date(Date.now() + tokenData.expires_in * 1000)

      return {
        accessToken: tokenData.access_token,
        refreshToken: tokenData.refresh_token,
        idToken: tokenData.id_token,
        tokenType: tokenData.token_type as 'Bearer' | 'Basic',
        expiresIn: tokenData.expires_in,
        expiresAt,
        scope: tokenData.scope.split(' '),
        provider: 'mychart'
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const errorMessage = error.response?.data?.error_description || 
                           error.response?.data?.error || 
                           error.message
        throw new ProviderError(
          `MyChart token exchange failed: ${errorMessage}`,
          'mychart'
        )
      }
      throw new ProviderError(
        `MyChart token exchange failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'mychart'
      )
    }
  }

  /**
   * Refresh access token using refresh token
   */
  async refreshAccessToken(refreshToken: string): Promise<TokenSet> {
    try {
      const tokenUrl = `${this.getBaseUrl()}/oauth2/token`
      
      const params = new URLSearchParams({
        grant_type: 'refresh_token',
        client_id: this.config.clientId,
        client_secret: this.config.clientSecret,
        refresh_token: refreshToken
      })

      const response = await axios.post<MyChartTokenResponse>(tokenUrl, params, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Accept': 'application/json'
        }
      })

      const tokenData = response.data
      const expiresAt = new Date(Date.now() + tokenData.expires_in * 1000)

      return {
        accessToken: tokenData.access_token,
        refreshToken: tokenData.refresh_token || refreshToken,
        idToken: tokenData.id_token,
        tokenType: tokenData.token_type as 'Bearer' | 'Basic',
        expiresIn: tokenData.expires_in,
        expiresAt,
        scope: tokenData.scope.split(' '),
        provider: 'mychart'
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const errorMessage = error.response?.data?.error_description || 
                           error.response?.data?.error || 
                           error.message
        throw new ProviderError(
          `MyChart token refresh failed: ${errorMessage}`,
          'mychart'
        )
      }
      throw new ProviderError(
        `MyChart token refresh failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'mychart'
      )
    }
  }

  /**
   * Revoke token
   */
  async revokeToken(token: string): Promise<void> {
    try {
      const revokeUrl = `${this.getBaseUrl()}/oauth2/revoke`
      
      const params = new URLSearchParams({
        token,
        client_id: this.config.clientId,
        client_secret: this.config.clientSecret
      })

      await axios.post(revokeUrl, params, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      })
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const errorMessage = error.response?.data?.error_description || 
                           error.response?.data?.error || 
                           error.message
        throw new ProviderError(
          `MyChart token revocation failed: ${errorMessage}`,
          'mychart'
        )
      }
      throw new ProviderError(
        `MyChart token revocation failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'mychart'
      )
    }
  }

  /**
   * Validate token with MyChart
   */
  async validateToken(token: string): Promise<boolean> {
    try {
      const introspectUrl = `${this.getBaseUrl()}/oauth2/introspect`
      
      const params = new URLSearchParams({
        token,
        client_id: this.config.clientId,
        client_secret: this.config.clientSecret
      })

      const response = await axios.post(introspectUrl, params, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Accept': 'application/json'
        }
      })

      return response.data.active === true
    } catch (error) {
      // If validation fails, assume token is invalid
      return false
    }
  }

  /**
   * Get user info from MyChart
   */
  async getUserInfo(accessToken: string): Promise<any> {
    try {
      const userInfoUrl = `${this.getBaseUrl()}/oauth2/userinfo`
      
      const response = await axios.get(userInfoUrl, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Accept': 'application/json'
        }
      })

      return response.data
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const errorMessage = error.response?.data?.error_description || 
                           error.response?.data?.error || 
                           error.message
        throw new ProviderError(
          `MyChart user info failed: ${errorMessage}`,
          'mychart'
        )
      }
      throw new ProviderError(
        `MyChart user info failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'mychart'
      )
    }
  }

  private getBaseUrl(): string {
    return this.config.environment === 'production' 
      ? this.config.productionUrl 
      : this.config.sandboxUrl
  }

  private generateState(): string {
    return randomBytes(32).toString('hex')
  }

  private generateCodeVerifier(): string {
    return randomBytes(32).toString('base64url')
  }

  private generateCodeChallenge(codeVerifier: string): string {
    const crypto = require('crypto')
    return crypto.createHash('sha256').update(codeVerifier).digest('base64url')
  }
}
