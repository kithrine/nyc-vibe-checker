import { render, screen } from '@testing-library/react'
import { test, expect } from 'vitest'
import VibeCards, { computeScores } from './VibeCards'

const complaints = [
  { complaint_type: 'Noise - Residential', total: 400 },
  { complaint_type: 'Noise - Commercial',  total: 200 },
  { complaint_type: 'Sidewalk Condition',  total: 100 },
  { complaint_type: 'Rodent',              total: 50  },
]

test('computeScores: noise is 10.0 when it has the highest total', () => {
  const scores = computeScores(complaints)
  expect(scores.find(s => s.label === 'NOISE').score).toBe(10.0)
})

test('computeScores: pedestrian normalized relative to noise', () => {
  const scores = computeScores(complaints)
  // pedestrian = 100, noise = 600 → round(100/600 * 100) / 10 = round(16.67) / 10 = 1.7
  expect(scores.find(s => s.label === 'PEDESTRIAN').score).toBe(1.7)
})

test('computeScores: maintenance includes rodent keyword', () => {
  const scores = computeScores(complaints)
  // maintenance = 50 (rodent), noise = 600 → round(50/600 * 100) / 10 = round(8.33) / 10 = 0.8
  expect(scores.find(s => s.label === 'MAINTENANCE').score).toBe(0.8)
})

test('computeScores: empty array returns all zeros without crashing', () => {
  const scores = computeScores([])
  scores.forEach(s => expect(s.score).toBe(0))
})

test('renders 3 score card labels', () => {
  render(<VibeCards complaints={complaints} />)
  expect(screen.getByText('NOISE')).toBeInTheDocument()
  expect(screen.getByText('PEDESTRIAN')).toBeInTheDocument()
  expect(screen.getByText('MAINTENANCE')).toBeInTheDocument()
})
