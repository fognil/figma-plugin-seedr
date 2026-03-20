import { randomItem, randomInt } from '../utils/random'
import type { GeneratorOptions } from '../types'

const DICEBEAR_STYLES = [
  'avataaars',
  'adventurer',
  'big-smile',
  'lorelei',
  'micah',
  'miniavs',
  'notionists',
  'pixel-art',
  'thumbs',
  'fun-emoji',
]

const SEEDS = [
  'alex', 'anna', 'bob', 'chris', 'david', 'emma', 'frank', 'grace',
  'henry', 'iris', 'jack', 'kate', 'leo', 'mia', 'nick', 'olivia',
  'paul', 'quinn', 'ryan', 'sarah', 'tom', 'victor', 'wendy', 'luna',
  'max', 'zoe', 'sam', 'lily', 'james', 'sofia', 'noah', 'ava',
]

export function generateAvatarUrl(options: GeneratorOptions = {}): string {
  const style = options.avatarStyle || 'avataaars'
  const seed = randomItem(SEEDS) + randomInt(1, 999)

  if (style === 'photo') {
    // Real human photos from Pravatar
    const id = randomInt(1, 70)
    return `https://i.pravatar.cc/256?img=${id}`
  }

  if (style === 'initials') {
    // Initials-based avatar from UI Avatars
    const name = randomItem(SEEDS)
    const colors = ['0D99FF', '14AE5C', 'F24822', 'FFCD29', '9747FF', 'FF6B6B', '4ECDC4']
    const bg = randomItem(colors)
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&size=256&background=${bg}&color=fff&rounded=true&bold=true&format=png`
  }

  // DiceBear illustrated avatars
  return `https://api.dicebear.com/9.x/${style}/png?seed=${encodeURIComponent(seed)}&size=256`
}

export const AVATAR_STYLES = [
  { value: 'avataaars', label: 'Cartoon' },
  { value: 'adventurer', label: 'Adventurer' },
  { value: 'big-smile', label: 'Big Smile' },
  { value: 'lorelei', label: 'Lorelei' },
  { value: 'micah', label: 'Micah' },
  { value: 'pixel-art', label: 'Pixel Art' },
  { value: 'notionists', label: 'Notionists' },
  { value: 'thumbs', label: 'Thumbs' },
  { value: 'fun-emoji', label: 'Emoji' },
  { value: 'photo', label: 'Real Photo' },
  { value: 'initials', label: 'Initials' },
]
