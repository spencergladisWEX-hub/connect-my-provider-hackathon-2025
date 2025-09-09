import { test, expect } from '@playwright/test'

test.describe('Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('should display the main dashboard', async ({ page }) => {
    // Check if the main heading is visible
    await expect(page.getByRole('heading', { name: 'Welcome to WEX Benefits Portal' })).toBeVisible()
    
    // Check if the description is visible
    await expect(page.getByText('Connect your healthcare providers for seamless FSA substantiation')).toBeVisible()
  })

  test('should display stats cards', async ({ page }) => {
    // Check if stats cards are visible
    await expect(page.getByText('Total Transactions')).toBeVisible()
    await expect(page.getByText('Connected Providers')).toBeVisible()
    await expect(page.getByText('Pending Approvals')).toBeVisible()
    await expect(page.getByText('Approved This Month')).toBeVisible()
  })

  test('should display quick actions', async ({ page }) => {
    // Check if quick action cards are visible
    await expect(page.getByText('Quick Actions')).toBeVisible()
    await expect(page.getByText('Connect Provider')).toBeVisible()
    await expect(page.getByText('View Transactions')).toBeVisible()
    await expect(page.getByText('View Reports')).toBeVisible()
  })

  test('should display recent transactions section', async ({ page }) => {
    // Check if recent transactions section is visible
    await expect(page.getByText('Recent Transactions')).toBeVisible()
  })

  test('should navigate to connect provider page', async ({ page }) => {
    // Click on connect provider link
    await page.getByRole('link', { name: 'Connect Provider' }).click()
    
    // Check if we're on the connect provider page
    await expect(page.getByRole('heading', { name: 'Connect Your Provider' })).toBeVisible()
  })

  test('should navigate to transactions page', async ({ page }) => {
    // Click on view transactions link
    await page.getByRole('link', { name: 'View Transactions' }).click()
    
    // Check if we're on the transactions page
    await expect(page.getByRole('heading', { name: 'Transactions' })).toBeVisible()
  })

  test('should be responsive on mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 })
    
    // Check if the main heading is still visible
    await expect(page.getByRole('heading', { name: 'Welcome to WEX Benefits Portal' })).toBeVisible()
    
    // Check if stats cards are still visible (should be stacked)
    await expect(page.getByText('Total Transactions')).toBeVisible()
  })
})
