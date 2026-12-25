import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router'

const base =
  'inline-flex items-center justify-center rounded-md px-5 py-3 font-semibold disabled:opacity-40'
const variants = {
  primary: `${base} bg-fg text-bg hover:opacity-90`,
  secondary: `${base} border border-line bg-surface text-fg hover:border-fg`,
}
type Variant = keyof typeof variants

export const Button = ({
  variant = 'primary',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) => (
  <button type="button" className={`${variants[variant]} ${className}`} {...props} />
)

export const ButtonLink = ({
  variant = 'primary',
  className = '',
  ...props
}: LinkProps & { variant?: Variant }) => (
  <Link className={`${variants[variant]} ${className}`} {...props} />
)

export const IconButton = ({
  label,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) => (
  <button
    type="button"
    aria-label={label}
    className="grid size-11 shrink-0 place-items-center rounded-md hover:bg-surface disabled:opacity-30"
    {...props}
  />
)

export const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section>
    <h2 className="heading mb-3 text-xl">{title}</h2>
    {children}
  </section>
)
