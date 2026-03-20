import type { Category } from '../types'

const TAG_MAP: Record<string, Category> = {
  '#name': 'name',
  '#fullname': 'name',
  '#firstname': 'name',
  '#lastname': 'name',
  '#email': 'email',
  '#mail': 'email',
  '#phone': 'phone',
  '#tel': 'phone',
  '#mobile': 'phone',
  '#date': 'date',
  '#time': 'date',
  '#datetime': 'date',
  '#price': 'price',
  '#cost': 'price',
  '#amount': 'price',
  '#money': 'price',
}

export function parseLayerTag(layerName: string): Category | null {
  const lower = layerName.toLowerCase().trim()

  // Exact match first
  if (TAG_MAP[lower]) return TAG_MAP[lower]

  // Check if name contains a tag
  for (const [tag, category] of Object.entries(TAG_MAP)) {
    if (lower.includes(tag)) return category
  }

  return null
}
