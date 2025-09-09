import { describe, it, expect } from 'vitest'
import { render, screen } from '../utils'
import LoadingSpinner from '@/components/LoadingSpinner'

describe('LoadingSpinner', () => {
  it('renders with default props', () => {
    render(<LoadingSpinner />)
    
    const spinner = screen.getByRole('status', { hidden: true })
    expect(spinner).toBeInTheDocument()
  })

  it('renders with custom size', () => {
    render(<LoadingSpinner size="lg" />)
    
    const spinner = screen.getByRole('status', { hidden: true })
    expect(spinner).toHaveClass('h-12', 'w-12')
  })

  it('renders with custom color', () => {
    render(<LoadingSpinner color="text-red-500" />)
    
    const spinner = screen.getByRole('status', { hidden: true })
    expect(spinner).toHaveClass('text-red-500')
  })

  it('renders with custom className', () => {
    render(<LoadingSpinner className="custom-class" />)
    
    const spinner = screen.getByRole('status', { hidden: true })
    expect(spinner).toHaveClass('custom-class')
  })

  it('applies correct size classes', () => {
    const { rerender } = render(<LoadingSpinner size="sm" />)
    expect(screen.getByRole('status', { hidden: true })).toHaveClass('h-4', 'w-4')

    rerender(<LoadingSpinner size="md" />)
    expect(screen.getByRole('status', { hidden: true })).toHaveClass('h-8', 'w-8')

    rerender(<LoadingSpinner size="lg" />)
    expect(screen.getByRole('status', { hidden: true })).toHaveClass('h-12', 'w-12')
  })
})
