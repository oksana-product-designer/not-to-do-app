import { fireEvent, render, screen } from '@testing-library/react'
import { Button } from './Button/Button.tsx'
import { Checkbox } from './Checkbox/Checkbox.tsx'
import { TextField } from './TextField/TextField.tsx'

describe('TextField', () => {
  it('links the label to the input', () => {
    render(<TextField label="Email" type="email" />)
    expect(screen.getByLabelText('Email')).toHaveAttribute('type', 'email')
  })

  it('reads the error to screen readers and marks the input invalid', () => {
    render(<TextField label="Email" error="Enter an email address" />)
    const input = screen.getByLabelText('Email')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Enter an email address')
  })

  it('reads the hint when there is no error', () => {
    render(<TextField label="Password" type="password" helper="At least 8 characters" />)
    expect(screen.getByLabelText('Password')).toHaveAccessibleDescription('At least 8 characters')
  })

  it('shows and hides the password with the eye button', () => {
    render(<TextField label="Password" type="password" />)
    const input = screen.getByLabelText('Password')
    const eye = screen.getByRole('button', { name: 'Show password' })
    expect(input).toHaveAttribute('type', 'password')
    expect(eye).toHaveAttribute('aria-pressed', 'false')

    fireEvent.click(eye)
    expect(input).toHaveAttribute('type', 'text')
    expect(eye).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(eye)
    expect(input).toHaveAttribute('type', 'password')
  })
})

describe('Checkbox', () => {
  it('is a real checkbox that the label toggles', () => {
    render(<Checkbox label="Remember me" />)
    const box = screen.getByRole('checkbox', { name: 'Remember me' })
    expect(box).not.toBeChecked()
    fireEvent.click(screen.getByText('Remember me'))
    expect(box).toBeChecked()
  })

  it('reads its error', () => {
    render(<Checkbox label="I agree to the Terms" error="Tick this to continue" />)
    expect(screen.getByRole('checkbox')).toHaveAccessibleDescription('Tick this to continue')
  })
})

describe('Button', () => {
  it('is a real button that does not submit forms by accident', () => {
    render(<Button>Cancel</Button>)
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveAttribute('type', 'button')
  })
})
