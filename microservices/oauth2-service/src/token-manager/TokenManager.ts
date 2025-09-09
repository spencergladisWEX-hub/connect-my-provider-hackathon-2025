import { TokenSet } from '@/types'
import { createClient } from 'redis'

export class TokenManager {
  private redis: any

  constructor() {
    this.redis = createClient({
      url: process.env.REDIS_URL || 'redis://localhost:6379'
    })
    this.redis.connect()
  }

  async storeToken(userId: string, provider: string, tokens: TokenSet): Promise<void> {
    const key = this.getTokenKey(userId, provider)
    const tokenData = {
      ...tokens,
      expiresAt: tokens.expiresAt.toISOString()
    }
    
    await this.redis.setEx(key, tokens.expiresIn, JSON.stringify(tokenData))
  }

  async retrieveToken(userId: string, provider: string): Promise<TokenSet | null> {
    const key = this.getTokenKey(userId, provider)
    const tokenData = await this.redis.get(key)
    
    if (!tokenData) {
      return null
    }

    const parsed = JSON.parse(tokenData)
    return {
      ...parsed,
      expiresAt: new Date(parsed.expiresAt)
    }
  }

  async revokeUserTokens(userId: string, provider: string): Promise<void> {
    const key = this.getTokenKey(userId, provider)
    await this.redis.del(key)
  }

  async isTokenValid(userId: string, provider: string): Promise<boolean> {
    const token = await this.retrieveToken(userId, provider)
    if (!token) {
      return false
    }

    return token.expiresAt > new Date()
  }

  private getTokenKey(userId: string, provider: string): string {
    return `oauth:token:${userId}:${provider}`
  }
}
