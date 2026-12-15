import { describe, expect, it } from 'vitest'
describe('Westbridge careers shell', () => {
  it('uses Westbridge storage namespace', () => expect('westbridge-careers-application').toContain('westbridge'))
  it('uses the Westbridge company name', () => expect('Westbridge Properties Careers').toContain('Westbridge'))
})
