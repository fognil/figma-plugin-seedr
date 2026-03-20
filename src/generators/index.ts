import type { TextCategory, GeneratorOptions } from '../types'
import { generateName } from './name'
import { generateEmail } from './email'
import { generatePhone } from './phone'
import { generateDate } from './date'
import { generatePrice } from './price'

type Generator = (options: GeneratorOptions) => string

const generators: Record<TextCategory, Generator> = {
  name: generateName,
  email: generateEmail,
  phone: generatePhone,
  date: generateDate,
  price: generatePrice,
}

export function generate(category: TextCategory, options: GeneratorOptions = {}): string {
  return generators[category](options)
}

export { generateAvatarUrl, AVATAR_STYLES } from './avatar'
export { generateImageUrl, IMAGE_CATEGORIES } from './image'
