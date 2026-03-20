export function randomItem<T>(arr: T[]): T {
  if (arr.length === 0) throw new Error('randomItem called with empty array')
  return arr[Math.floor(Math.random() * arr.length)]
}

export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

export function randomFloat(min: number, max: number, decimals: number): number {
  const val = Math.random() * (max - min) + min
  return parseFloat(val.toFixed(decimals))
}
