import { useState, useEffect } from 'react'

export function usePersistedState<T>(key: string, defaultValue: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [state, setState] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(`mm-sim:${key}`)
      return stored ? JSON.parse(stored) : defaultValue
    } catch {
      return defaultValue
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(`mm-sim:${key}`, JSON.stringify(state))
    } catch { /* quota exceeded — ignore */ }
  }, [key, state])

  return [state, setState]
}
