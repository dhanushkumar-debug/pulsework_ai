import { cloneElement, isValidElement } from 'react'

const buttonVariants = {
  default:
    'bg-violet-600 text-white hover:bg-violet-700 focus-visible:ring-violet-400',
  outline:
    'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 focus-visible:ring-violet-400',
  ghost:
    'text-slate-700 hover:bg-slate-100 hover:text-slate-900 focus-visible:ring-violet-400',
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
  const classes = `inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:pointer-events-none disabled:opacity-50 ${buttonVariants[variant] || buttonVariants.default} ${buttonSizes[size] || buttonSizes.default} ${className}`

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
      className={`rounded-xl border border-slate-200 bg-white text-slate-900 shadow-sm ${className}`}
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
      className={`flex h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      {...props}
    />
  )
}

export function Label({ className = '', ...props }) {
  return (
    <label
      className={`text-sm font-medium leading-none text-slate-700 ${className}`}
      {...props}
    />
  )
}

export function Badge({ className = '', ...props }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}
      {...props}
    />
  )
}
