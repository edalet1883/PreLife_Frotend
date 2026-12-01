'use client'

import { useSyncExternalStore } from 'react'

const emptySubscribe = () => () => {}

/**
 * Hidrasiya təhlükəsiz "mounted" yoxlaması:
 * server renderində və hidrasiya anında false, client-də true.
 * (setState-in-effect lint pozuntusu olmadan.)
 */
export function useMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )
}
