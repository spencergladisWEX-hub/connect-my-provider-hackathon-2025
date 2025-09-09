import { test, expect } from '@playwright/test'

test.describe('Provider Connection', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/connect')
  })

  test('should display provider connection page', async ({ page }) => {
    // Check if the main heading is visible
    await expect(page.getByRole('heading', { name: 'Connect Your Provider' })).toBeVisible()
    
    // Check if the description is visible
    await expect(page.getByText('Link your healthcare providers for automatic FSA substantiation')).toBeVisible()
  })

  test('should display provider cards', async ({ page }) => {
    // Check if provider cards are visible
    await expect(page.getByText('Trellis Healthcare')).toBeVisible()
    await expect(page.getByText('Downtown Dental Associates')).toBeVisible()
    await expect(page.getByText('Vision Care Center')).toBeVisible()
  })

  test('should show provider status', async ({ page }) => {
    // Check if provider status badges are visible
    const disconnectedBadges = page.locator('text=Disconnected')
    await expect(disconnectedBadges).toHaveCount(3)
  })

  test('should allow connecting to a provider', async ({ page }) => {
    // Click on the first connect provider button
    const connectButton = page.getByRole('button', { name: 'Connect Provider' }).first()
    await connectButton.click()
    
    // Wait for the connection process (mock)
    await page.waitForTimeout(2000)
    
    // Check if the status changed to connected
    await expect(page.getByText('Connected')).toBeVisible()
  })

  test('should show provider types', async ({ page }) => {
    // Check if provider types are displayed
    await expect(page.getByText('Healthcare Provider')).toBeVisible()
    await expect(page.getByText('Dental Provider')).toBeVisible()
    await expect(page.getByText('Vision Provider')).toBeVisible()
  })

  test('should be responsive on mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 })
    
    // Check if the main heading is still visible
    await expect(page.getByRole('heading', { name: 'Connect Your Provider' })).toBeVisible()
    
    // Check if provider cards are still visible
    await expect(page.getByText('Trellis Healthcare')).toBeVisible()
  })

  test('should navigate back to dashboard', async ({ page }) => {
    // Click on the logo or navigation
    await page.getByRole('link', { name: 'WEX Benefits Portal' }).click()
    
    // Check if we're back on the dashboard
    await expect(page.getByRole('heading', { name: 'Welcome to WEX Benefits Portal' })).toBeVisible()
  })
})
