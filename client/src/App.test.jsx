import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi, afterEach, beforeEach, test, expect } from 'vitest'
import App from './App'

const mockData = {
  borough: 'BROOKLYN',
  day: 'Friday',
  complaints: [
    { complaint_type: 'Noise - Residential', total: 412 },
    { complaint_type: 'Illegal Parking', total: 287 }
  ],
  peakHour: 23,
  headline: "Brooklyn's Friday vibe: mostly Noise - Residential, peaking around 11pm"
}

beforeEach(() => {
  global.fetch = vi.fn().mockResolvedValue({
    ok: true,
    json: () => Promise.resolve(mockData)
  })
})

afterEach(() => vi.clearAllMocks())

test('renders borough and day dropdowns', async () => {
  render(<App />)
  expect(screen.getByLabelText(/borough/i)).toBeInTheDocument()
  expect(screen.getByLabelText(/day/i)).toBeInTheDocument()
  await waitFor(() => screen.getByText(/Friday vibe/))
})

test('shows headline after data loads', async () => {
  render(<App />)
  await waitFor(() => {
    expect(screen.getByText(/Friday vibe/)).toBeInTheDocument()
  })
})

test('fetches correct URL on initial render', async () => {
  render(<App />)
  await waitFor(() => screen.getByText(/Friday vibe/))
  expect(global.fetch).toHaveBeenCalledWith(
    expect.stringContaining('borough=BROOKLYN')
  )
  expect(global.fetch).toHaveBeenCalledWith(
    expect.stringContaining('day=Friday')
  )
})

test('re-fetches when borough changes', async () => {
  render(<App />)
  await waitFor(() => screen.getByText(/Friday vibe/))

  await userEvent.selectOptions(screen.getByLabelText(/borough/i), 'MANHATTAN')

  expect(global.fetch).toHaveBeenCalledWith(
    expect.stringContaining('borough=MANHATTAN')
  )
})

test('re-fetches when day changes', async () => {
  render(<App />)
  await waitFor(() => screen.getByText(/Friday vibe/))

  await userEvent.selectOptions(screen.getByLabelText(/day/i), 'Saturday')

  expect(global.fetch).toHaveBeenCalledWith(
    expect.stringContaining('day=Saturday')
  )
})
