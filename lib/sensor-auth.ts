import 'server-only'

import { createHash, timingSafeEqual } from 'node:crypto'

// Ключті тұрақты уақытта салыстырады (timing attack-тан қорғау).
export function isValidSensorKey(provided: unknown): boolean {
  const expected = process.env.SENSOR_API_KEY
  if (!expected || typeof provided !== 'string' || provided.length === 0) return false
  const a = createHash('sha256').update(provided).digest()
  const b = createHash('sha256').update(expected).digest()
  return timingSafeEqual(a, b)
}
