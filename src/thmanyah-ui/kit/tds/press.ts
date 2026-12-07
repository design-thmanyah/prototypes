import { tap } from '../prototype'

// A TDS part is a picture until it gets a handler, then it is a real control:
// click, Enter and Space run it, it takes focus, and an interactive stage
// gives it the hand. Films pass no handler and stay inert.
export const press = (fn?: () => void, label?: string) => (fn ? tap(fn, label) : {})
