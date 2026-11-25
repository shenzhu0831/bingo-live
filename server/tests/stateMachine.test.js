import { describe, it, expect } from 'vitest'
import { canTransition } from '../src/game/stateMachine.js'
import { SESSION_STATUS } from '../src/config.js'

const { WAITING, DRAWING, SUDDEN_DEATH, ENDED } = SESSION_STATUS

describe('canTransition', () => {
  it('允許 waiting → drawing', () => {
    expect(canTransition(WAITING, DRAWING)).toBe(true)
  })

  it('允許 drawing → ended 與 drawing → suddenDeath', () => {
    expect(canTransition(DRAWING, ENDED)).toBe(true)
    expect(canTransition(DRAWING, SUDDEN_DEATH)).toBe(true)
  })

  it('允許 suddenDeath → suddenDeath（續賽）與 suddenDeath → ended', () => {
    expect(canTransition(SUDDEN_DEATH, SUDDEN_DEATH)).toBe(true)
    expect(canTransition(SUDDEN_DEATH, ENDED)).toBe(true)
  })

  it('拒絕 ended → drawing', () => {
    expect(canTransition(ENDED, DRAWING)).toBe(false)
  })

  it('拒絕跳階 waiting → ended 與 waiting → suddenDeath', () => {
    expect(canTransition(WAITING, ENDED)).toBe(false)
    expect(canTransition(WAITING, SUDDEN_DEATH)).toBe(false)
  })

  it('未知狀態一律拒絕', () => {
    expect(canTransition('unknown', DRAWING)).toBe(false)
  })
})
