import { render } from 'preact'
import { useState, useEffect, useCallback } from 'preact/hooks'
import type { Category, GeneratorOptions, SandboxMessage, UIMessage } from '../types'

const CATEGORIES: { id: Category; icon: string; label: string }[] = [
  { id: 'name', icon: '👤', label: 'Name' },
  { id: 'email', icon: '✉️', label: 'Email' },
  { id: 'phone', icon: '📱', label: 'Phone' },
  { id: 'date', icon: '📅', label: 'Date' },
  { id: 'price', icon: '💰', label: 'Price' },
]

const LOCALES = [
  { value: 'en', label: 'English' },
  { value: 'vi', label: 'Tiếng Việt' },
  { value: 'ja', label: '日本語' },
]

const DATE_FORMATS = [
  { value: 'iso', label: '2024-03-15' },
  { value: 'us', label: '03/15/2024' },
  { value: 'eu', label: '15/03/2024' },
  { value: 'long-en', label: 'Mar 15, 2024' },
  { value: 'long-vi', label: '15 tháng 03, 2024' },
  { value: 'short', label: '15/03/24' },
]

const CURRENCIES = [
  { value: 'usd', label: 'USD ($)' },
  { value: 'vnd', label: 'VND (₫)' },
  { value: 'eur', label: 'EUR (€)' },
  { value: 'jpy', label: 'JPY (¥)' },
  { value: 'krw', label: 'KRW (₩)' },
]

function App() {
  const [selectedCategory, setSelectedCategory] = useState<Category>('name')
  const [textCount, setTextCount] = useState(0)
  const [toast, setToast] = useState<string | null>(null)

  // Options
  const [locale, setLocale] = useState('en')
  const [gender, setGender] = useState<'any' | 'male' | 'female'>('any')
  const [dateFormat, setDateFormat] = useState('iso')
  const [currency, setCurrency] = useState('usd')

  // Listen for messages from sandbox
  useEffect(() => {
    const handler = (event: MessageEvent) => {
      const msg = event.data.pluginMessage as SandboxMessage
      if (!msg) return

      if (msg.type === 'selection-changed') {
        setTextCount(msg.count)
      } else if (msg.type === 'fill-complete') {
        showToast(`Filled ${msg.filled} layer${msg.filled !== 1 ? 's' : ''}${msg.skipped ? `, ${msg.skipped} skipped` : ''}`)
      } else if (msg.type === 'fill-error') {
        showToast(msg.message)
      }
    }
    window.addEventListener('message', handler)
    return () => window.removeEventListener('message', handler)
  }, [])

  const showToast = useCallback((text: string) => {
    setToast(text)
    setTimeout(() => setToast(null), 2000)
  }, [])

  const getOptions = useCallback((): GeneratorOptions => {
    return { locale, gender, format: dateFormat, currency }
  }, [locale, gender, dateFormat, currency])

  const handleFill = useCallback(() => {
    const msg: UIMessage = {
      type: 'fill-selection',
      category: selectedCategory,
      options: getOptions(),
    }
    parent.postMessage({ pluginMessage: msg }, '*')
  }, [selectedCategory, getOptions])

  const handleAutoFill = useCallback(() => {
    const msg: UIMessage = {
      type: 'auto-fill',
      options: getOptions(),
    }
    parent.postMessage({ pluginMessage: msg }, '*')
  }, [getOptions])

  const renderOptions = () => {
    switch (selectedCategory) {
      case 'name':
        return (
          <>
            <div class="option-row">
              <span class="option-label">Country</span>
              <select class="option-select" value={locale} onChange={(e) => setLocale((e.target as HTMLSelectElement).value)}>
                {LOCALES.map((l) => <option value={l.value}>{l.label}</option>)}
              </select>
            </div>
            <div class="option-row">
              <span class="option-label">Gender</span>
              <select class="option-select" value={gender} onChange={(e) => setGender((e.target as HTMLSelectElement).value as 'any' | 'male' | 'female')}>
                <option value="any">Any</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
          </>
        )
      case 'phone':
        return (
          <div class="option-row">
            <span class="option-label">Country</span>
            <select class="option-select" value={locale} onChange={(e) => setLocale((e.target as HTMLSelectElement).value)}>
              <option value="us">US</option>
              <option value="vn">Vietnam</option>
              <option value="jp">Japan</option>
              <option value="uk">UK</option>
              <option value="kr">Korea</option>
            </select>
          </div>
        )
      case 'date':
        return (
          <div class="option-row">
            <span class="option-label">Format</span>
            <select class="option-select" value={dateFormat} onChange={(e) => setDateFormat((e.target as HTMLSelectElement).value)}>
              {DATE_FORMATS.map((f) => <option value={f.value}>{f.label}</option>)}
            </select>
          </div>
        )
      case 'price':
        return (
          <div class="option-row">
            <span class="option-label">Currency</span>
            <select class="option-select" value={currency} onChange={(e) => setCurrency((e.target as HTMLSelectElement).value)}>
              {CURRENCIES.map((c) => <option value={c.value}>{c.label}</option>)}
            </select>
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div>
      <div class="container">
        {/* Category picker */}
        <div class="section">
          <div class="section-title">Fill with</div>
          <div class="categories">
            {CATEGORIES.map((cat) => (
              <button
                class={`category-btn ${selectedCategory === cat.id ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat.id)}
              >
                <span class="category-icon">{cat.icon}</span>
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Options */}
        <div class="section">
          <div class="section-title">Options</div>
          <div class="options">
            {renderOptions()}
          </div>
        </div>

        {/* Fill button */}
        <button
          class="btn btn-primary"
          disabled={textCount === 0}
          onClick={handleFill}
        >
          Fill Selected ({textCount} layer{textCount !== 1 ? 's' : ''})
        </button>

        <div class="divider" />

        {/* Auto-fill */}
        <div class="section">
          <div class="section-title">Auto Fill</div>
          <div class="auto-fill-hint">
            Fill layers by name tag:{' '}
            <span class="tag">#name</span>{' '}
            <span class="tag">#email</span>{' '}
            <span class="tag">#phone</span>{' '}
            <span class="tag">#date</span>{' '}
            <span class="tag">#price</span>
          </div>
          <button
            class="btn btn-secondary"
            disabled={textCount === 0}
            onClick={handleAutoFill}
          >
            Auto Fill by Layer Name
          </button>
        </div>
      </div>

      {/* Status bar */}
      <div class="status-bar">
        {textCount > 0
          ? `${textCount} text layer${textCount !== 1 ? 's' : ''} selected`
          : 'Select text layers to fill'
        }
      </div>

      {/* Toast */}
      {toast && <div class="toast">{toast}</div>}
    </div>
  )
}

render(<App />, document.getElementById('app')!)
