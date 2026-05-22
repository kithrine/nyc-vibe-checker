import { render, screen } from '@testing-library/react'
import { test, expect } from 'vitest'
import ChartPanel from './ChartPanel'

const complaints = [
  { complaint_type: 'Noise - Residential', total: 412 },
  { complaint_type: 'Illegal Parking',     total: 287 },
]

test('renders Top Complaints header', () => {
  render(<ChartPanel complaints={complaints} loading={false} />)
  expect(screen.getByText(/top complaints/i)).toBeInTheDocument()
})

test('shows loading text when loading=true', () => {
  render(<ChartPanel complaints={null} loading={true} />)
  expect(screen.getByText(/loading/i)).toBeInTheDocument()
})

test('shows loading text when complaints is null and not loading', () => {
  render(<ChartPanel complaints={null} loading={false} />)
  expect(screen.getByText(/loading/i)).toBeInTheDocument()
})
