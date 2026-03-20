import { randomInt, randomFloat } from '../utils/random'
import type { GeneratorOptions } from '../types'
import priceData from '../data/prices.json'

interface CurrencyConfig {
  symbol: string
  min: number
  max: number
  decimals: number
  position: 'before' | 'after'
  separator: string
  grouping: string
}

function formatNumber(num: number, config: CurrencyConfig): string {
  const parts = num.toFixed(config.decimals).split('.')
  // Add grouping separators to integer part
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, config.grouping)
  return parts.join(config.separator)
}

export function generatePrice(options: GeneratorOptions = {}): string {
  const currency = options.currency || 'usd'
  const config = (priceData.currencies as Record<string, CurrencyConfig>)[currency]
    || priceData.currencies.usd as CurrencyConfig

  let value: number
  if (config.decimals === 0) {
    // Round to nice numbers for currencies like VND
    const raw = randomInt(config.min, config.max)
    value = Math.round(raw / 1000) * 1000
  } else {
    value = randomFloat(config.min, config.max, config.decimals)
  }

  const formatted = formatNumber(value, config)

  if (config.position === 'before') {
    return `${config.symbol}${formatted}`
  }
  return `${formatted}${config.symbol}`
}
