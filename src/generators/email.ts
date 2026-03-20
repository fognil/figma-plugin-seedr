import { randomItem, randomInt } from '../utils/random'
import type { GeneratorOptions } from '../types'
import emailData from '../data/emails.json'

const FIRST_PARTS = [
  'alex', 'anna', 'bob', 'chris', 'david', 'emma', 'frank', 'grace',
  'henry', 'iris', 'jack', 'kate', 'leo', 'mia', 'nick', 'olivia',
  'paul', 'quinn', 'ryan', 'sarah', 'tom', 'uma', 'victor', 'wendy',
  'luna', 'max', 'zoe', 'sam', 'lily', 'james', 'sofia', 'noah',
]

const SEPARATORS = ['.', '_', '']

export function generateEmail(_options: GeneratorOptions = {}): string {
  const name = randomItem(FIRST_PARTS)
  const sep = randomItem(SEPARATORS)
  const suffix = randomInt(1, 99)
  const domain = randomItem(emailData.domains)

  // Randomly decide format
  const formats = [
    `${name}${sep}${suffix}@${domain}`,
    `${name}@${domain}`,
    `${name}${sep}${randomItem(FIRST_PARTS)}@${domain}`,
  ]

  return randomItem(formats)
}
