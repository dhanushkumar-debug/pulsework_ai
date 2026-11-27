import { cloneElement, isValidElement } from 'react'

const buttonVariants = {
  default:
    'bg-violet-500 text-white shadow-lg shadow-violet-950/30 hover:bg-violet-400 focus-visible:ring-violet-300',
  outline:
    'border border-white/15 bg-white/[0.03] text-slate-200 hover:border-white/25 hover:bg-white/[0.07] focus-visible:ring-white/40',
}

const buttonSizes = {
  default: 'h-10 px-4 py-2 text-sm',
  sm: 'h-9 px-3 text-sm',
  lg: 'h-12 px-5 text-sm',
}

export function Button({
  asChild = false,
  className = '',
  size = 'default',
  variant = 'default',
  children,
  ...props
}) {
  const classes = `inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-medium transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#08090d] disabled:pointer-events-none disabled:opacity-50 ${buttonVariants[variant]} ${buttonSizes[size]} ${className}`

  if (asChild && isValidElement(children)) {
    return cloneElement(children, {
      ...props,
      className: `${classes} ${children.props.className ?? ''}`,
    })
  }

  return (
    <button className={classes} {...props}>
      {children}
    </button>
  )
}

export function Card({ className = '', ...props }) {
  return (
    <section
      className={`rounded-2xl border border-white/10 bg-[#101116] text-white ${className}`}
      {...props}
    />
  )
}

export function CardHeader({ className = '', ...props }) {
  return <div className={`p-6 ${className}`} {...props} />
}

export function CardContent({ className = '', ...props }) {
  return <div className={`p-6 pt-0 ${className}`} {...props} />
}

export function Input({ className = '', ...props }) {
  return (
    <input
      className={`flex h-11 w-full rounded-xl border border-white/10 bg-[#0b0c11] px-3.5 py-2 text-sm text-white shadow-sm outline-none transition placeholder:text-slate-600 hover:border-white/20 focus:border-violet-400/70 focus:ring-2 focus:ring-violet-400/15 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      {...props}
    />
  )
}

export function Label({ className = '', ...props }) {
  return (
    <label
      className={`text-sm font-medium leading-none text-slate-200 ${className}`}
      {...props}
    />
  )
}
