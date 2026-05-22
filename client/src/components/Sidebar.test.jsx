import { render, screen, fireEvent } from '@testing-library/react'
import { vi, test, expect } from 'vitest'
import Sidebar from './Sidebar'

test('renders Vibe Checker as active nav item', () => {
  render(<Sidebar theme="dark" onToggle={() => {}} />)
  expect(screen.getByText('Vibe Checker')).toBeInTheDocument()
})

test('renders all 4 nav items', () => {
  render(<Sidebar theme="dark" onToggle={() => {}} />)
  expect(screen.getByText('Compare Days')).toBeInTheDocument()
  expect(screen.getByText('All Boroughs')).toBeInTheDocument()
  expect(screen.getByText('About')).toBeInTheDocument()
})

test('shows Light button when theme is dark', () => {
  render(<Sidebar theme="dark" onToggle={() => {}} />)
  expect(screen.getByText('☀️ Light')).toBeInTheDocument()
})

test('shows Dark button when theme is light', () => {
  render(<Sidebar theme="light" onToggle={() => {}} />)
  expect(screen.getByText('🌙 Dark')).toBeInTheDocument()
})

test('calls onToggle when toggle button is clicked', () => {
  const onToggle = vi.fn()
  render(<Sidebar theme="dark" onToggle={onToggle} />)
  fireEvent.click(screen.getByText('☀️ Light'))
  expect(onToggle).toHaveBeenCalledOnce()
})
