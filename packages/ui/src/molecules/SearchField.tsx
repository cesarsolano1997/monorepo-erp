import type { ComponentProps } from 'react'
import { IconSearch } from '../atoms/IconSearch'
import { TextField } from './TextField'

type Props = Omit<ComponentProps<typeof TextField>, 'type' | 'prefix'>

export function SearchField({ label, ...rest }: Props) {
  return <TextField label={label} type="search" prefix={<IconSearch />} {...rest} />
}
