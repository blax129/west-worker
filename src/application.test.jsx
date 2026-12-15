// @vitest-environment jsdom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Application } from './main.jsx'

const draft = {
  name: 'Test Applicant', email: 'applicant@example.com', phone: '',
  experience: 'I regularly join groups and create posts', postingFrequency: 'Daily',
  referral: 'Facebook group', groupRules: 'Comfortable doing this independently',
  listingSkills: 'Yes, I can do all of these', employment: 'Not currently working',
  sevenDayAvailability: 'Yes, I can meet this seven-day schedule', dailyHours: '1–2 hours',
  availability: 'Immediately after approval', workload: 'Yes', device: 'Phone',
  internet: 'Yes, consistently', updates: 'Once a day', motivation: 'I enjoy organizing listings.',
  paymentPreference: 'Other / I would like to discuss this', consent: true
}
let root
let container
const mount = (data) => {
  if (data) localStorage.setItem('westbridge-careers-application', JSON.stringify(data))
  act(() => root.render(<Application onHome={() => {}} />))
}
const advance = () => act(() => container.querySelector('.form-actions .button').click())
const goToLastStep = () => { advance(); advance(); advance() }

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  location.hash = ''
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  vi.stubEnv('VITE_FORMSPREE_ENDPOINT', 'https://example.com/test-form')
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true }))
  window.emailjs = { send: vi.fn().mockResolvedValue({}) }
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
})
afterEach(() => {
  act(() => root.unmount())
  container.remove()
  delete window.emailjs
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})
describe('application navigation and submission', () => {
  it('blocks an empty first step and provides a home control', () => {
    mount()
    expect(container.querySelector('.application-home').textContent).toContain('Home')
    advance()
    expect(container.textContent).toContain('Please complete this question.')
    expect(container.textContent).toContain('Contact details')
    expect(fetch).not.toHaveBeenCalled()
  })
  it('moves through all four steps and submits the correct data once', async () => {
    mount(draft)
    advance()
    expect(container.textContent).toContain('Facebook experience')
    advance()
    expect(container.textContent).toContain('Availability & work')
    advance()
    expect(container.textContent).toContain('Setup & approach')
    await act(async () => container.querySelector('#submit-application').click())
    expect(fetch).toHaveBeenCalledTimes(1)
    const payload = JSON.parse(fetch.mock.calls[0][1].body)
    expect(payload.email).toBe(draft.email)
    expect(payload.application_key).toMatch(/^WB-[A-Z0-9]{8}$/)
    expect(window.emailjs.send).toHaveBeenCalledTimes(1)
    expect(location.hash).toBe('#confirmation')
    expect(localStorage.getItem('westbridge-careers-application')).toBeNull()
    expect(JSON.parse(localStorage.getItem('westbridge-careers-status')).key).toBe(payload.application_key)
  })
  it('keeps the draft and offers a retry when submission fails', async () => {
    fetch.mockRejectedValueOnce(new Error('Offline'))
    mount(draft)
    goToLastStep()
    await act(async () => container.querySelector('#submit-application').click())
    expect(container.querySelector('[role="alert"]').textContent).toContain('Please try again')
    expect(localStorage.getItem('westbridge-careers-application')).toBeTruthy()
    expect(window.emailjs.send).not.toHaveBeenCalled()
    await act(async () => container.querySelector('#submit-application').click())
    expect(location.hash).toBe('#confirmation')
  })
  it('requires consent before sending', async () => {
    mount({ ...draft, consent: false })
    goToLastStep()
    await act(async () => container.querySelector('#submit-application').click())
    expect(container.textContent).toContain('Please acknowledge')
    expect(fetch).not.toHaveBeenCalled()
  })
  it('does not resend an accepted application if confirmation email fails', async () => {
    window.emailjs.send.mockRejectedValueOnce(new Error('Email unavailable'))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    mount(draft)
    goToLastStep()
    await act(async () => container.querySelector('#submit-application').click())
    expect(fetch).toHaveBeenCalledTimes(1)
    expect(location.hash).toBe('#confirmation')
  })
})
