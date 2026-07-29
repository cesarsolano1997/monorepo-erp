import type { ChangeEvent, InputHTMLAttributes, ReactNode } from 'react'
import { Field } from './Field'
import { digitsOnly } from '../utils/digitsOnly'

type Mode = 'text' | 'numeric'

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'prefix' | 'type'> & {
  label: string
  mode?: Mode
  prefix?: ReactNode
  suffix?: ReactNode
  type?: 'text' | 'search' | 'password' | 'tel' | 'email'
}

export function TextField({
  label,
  mode = 'text',
  prefix,
  suffix,
  type = 'text',
  onChange,
  ...rest
}: Props) {
  const numeric = mode === 'numeric'

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    if (numeric) {
      const clean = digitsOnly(e.target.value)
      if (clean !== e.target.value) e.target.value = clean
    }
    onChange?.(e)
  }

  return (
    <Field label={label}>
      {prefix && <span className="affix">{prefix}</span>}
      <input
        type={type}
        inputMode={numeric ? 'numeric' : undefined}
        onChange={handleChange}
        {...rest}
      />
      {suffix && <span className="affix">{suffix}</span>}
    </Field>
  )
}
