import { randomItem, randomInt } from '../utils/random'
import type { GeneratorOptions } from '../types'

export const IMAGE_CATEGORIES = [
  { value: 'random', label: 'Random' },
  { value: 'food', label: 'Food' },
  { value: 'nature', label: 'Nature' },
  { value: 'travel', label: 'Travel' },
  { value: 'technology', label: 'Technology' },
  { value: 'business', label: 'Business' },
  { value: 'architecture', label: 'Architecture' },
  { value: 'fashion', label: 'Fashion' },
  { value: 'people', label: 'People' },
  { value: 'animals', label: 'Animals' },
  { value: 'city', label: 'City' },
]

export function generateImageUrl(options: GeneratorOptions = {}, width: number = 400, height: number = 300): string {
  const category = options.imageCategory || 'random'
  const randomId = randomInt(1, 9999)

  if (category === 'random') {
    // Lorem Picsum — high quality random photos
    return `https://picsum.photos/${width}/${height}?random=${randomId}`
  }

  // LoremFlickr — category-based images
  return `https://loremflickr.com/${width}/${height}/${category}?random=${randomId}`
}
