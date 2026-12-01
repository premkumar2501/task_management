import * as Select from '@radix-ui/react-select'
import { Check, ChevronDown } from 'lucide-react'

export interface SelectOption {
  label: string
  value: string
}

interface SelectFieldProps {
  value: string
  onChange: (value: string) => void
  options: SelectOption[]
  placeholder: string
  label: string
  className?: string
}

export default function SelectField({ value, onChange, options, placeholder, label, className }: SelectFieldProps) {
  return (
    <Select.Root value={value} onValueChange={onChange}>
      <Select.Trigger aria-label={label} className={className ?? 'inline-flex h-9 items-center justify-between gap-2 rounded-md border border-slate-200 bg-white px-3 text-xs text-slate-600 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100'}>
        <Select.Value placeholder={placeholder} />
        <Select.Icon><ChevronDown size={14} className="text-slate-400" /></Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content position="popper" sideOffset={5} className="z-50 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-lg border border-slate-200 bg-white p-1 shadow-xl shadow-slate-900/10">
          <Select.Viewport>
            {options.map((option) => (
              <Select.Item key={option.value} value={option.value} className="relative flex cursor-pointer select-none items-center rounded-md py-2 pl-3 pr-8 text-xs text-slate-700 outline-none data-[highlighted]:bg-brand-50 data-[highlighted]:text-brand-700">
                <Select.ItemText>{option.label}</Select.ItemText>
                <Select.ItemIndicator className="absolute right-2 inline-flex items-center"><Check size={14} /></Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  )
}
