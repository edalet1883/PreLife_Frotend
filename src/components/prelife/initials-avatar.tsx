'use client'

/** Adın baş hərflərindən avatar — şəkilsiz, təmiz və brend rənglərində.
 *  "Aysu Əliyeva" → "AE", "Nurlan Həsənli" → "NH" */
export function InitialsAvatar({
  name,
  size = 'md',
  className,
}: {
  name: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toLocaleUpperCase('az'))
    .join('')
  const box =
    size === 'lg'
      ? 'h-16 w-16 text-[22px]'
      : size === 'sm'
        ? 'h-10 w-10 text-[14px]'
        : 'h-12 w-12 text-[17px]'
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--tint)] font-bold text-[var(--accent-text)] ${box} ${className ?? ''}`}
    >
      {initials}
    </span>
  )
}
