import type { ReactNode } from 'react'

const icon = (children: ReactNode) => () => (
  <svg
    viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
  >
    {children}
  </svg>
)

export const UserIcon = icon(<><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></>)
export const PenIcon = icon(<path d="M4 20l1-5L16 4l4 4L9 19l-5 1zM13 7l4 4" />)
export const CalendarIcon = icon(<><rect x="4" y="5" width="16" height="16" rx="1" /><path d="M4 10h16M8 3v4M16 3v4" /></>)
export const GearIcon = icon(<><path d="M4 7h9M19 7h1M4 17h1M11 17h9" /><circle cx="16" cy="7" r="3" /><circle cx="8" cy="17" r="3" /></>)
export const LeftIcon = icon(<path d="M15 5l-7 7 7 7" />)
export const RightIcon = icon(<path d="M9 5l7 7-7 7" />)
