import { render } from 'preact'
import { useState, useEffect, useCallback } from 'preact/hooks'
import type { Category, GeneratorOptions, SandboxMessage, UIMessage } from '../types'

const TEXT_CATEGORIES: { id: Category; icon: string; label: string }[] = [
  { id: 'name', icon: '👤', label: 'Name' },
  { id: 'email', icon: '✉', label: 'Email' },
  { id: 'phone', icon: '📱', label: 'Phone' },
  { id: 'date', icon: '📅', label: 'Date' },
  { id: 'price', icon: '💰', label: 'Price' },
]

const IMAGE_CATEGORIES: { id: Category; icon: string; label: string }[] = [
  { id: 'avatar', icon: '🧑', label: 'Avatar' },
  { id: 'image', icon: '🖼', label: 'Image' },
]

const LOCALES = [
  { value: 'en', label: 'English' },
  { value: 'vi', label: 'Tiếng Việt' },
  { value: 'ja', label: '日本語' },
]

const PHONE_COUNTRIES = [
  { value: 'us', label: 'US' },
  { value: 'vn', label: 'Vietnam' },
  { value: 'jp', label: 'Japan' },
  { value: 'uk', label: 'UK' },
  { value: 'kr', label: 'Korea' },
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

const AVATAR_STYLES = [
  { value: 'avataaars', label: 'Cartoon' },
  { value: 'adventurer', label: 'Adventurer' },
  { value: 'big-smile', label: 'Big Smile' },
  { value: 'lorelei', label: 'Lorelei' },
  { value: 'micah', label: 'Micah' },
  { value: 'pixel-art', label: 'Pixel Art' },
  { value: 'notionists', label: 'Notionists' },
  { value: 'fun-emoji', label: 'Emoji' },
  { value: 'photo', label: 'Real Photo' },
  { value: 'initials', label: 'Initials' },
]

const IMG_CATEGORIES = [
  { value: 'random', label: 'Random' },
  { value: 'food', label: 'Food' },
  { value: 'nature', label: 'Nature' },
  { value: 'travel', label: 'Travel' },
  { value: 'technology', label: 'Tech' },
  { value: 'business', label: 'Business' },
  { value: 'architecture', label: 'Architecture' },
  { value: 'fashion', label: 'Fashion' },
  { value: 'people', label: 'People' },
  { value: 'animals', label: 'Animals' },
  { value: 'city', label: 'City' },
]

function App() {
  const [textCount, setTextCount] = useState(0)
  const [imageCount, setImageCount] = useState(0)
  const [toast, setToast] = useState<string | null>(null)
  const [showOptions, setShowOptions] = useState(false)

  // Text options
  const [locale, setLocale] = useState('en')
  const [phoneCountry, setPhoneCountry] = useState('us')
  const [gender, setGender] = useState<'any' | 'male' | 'female'>('any')
  const [dateFormat, setDateFormat] = useState('iso')
  const [currency, setCurrency] = useState('usd')

  // Image options
  const [avatarStyle, setAvatarStyle] = useState('avataaars')
  const [imageCategory, setImageCategory] = useState('random')

  useEffect(() => {
    const handler = (event: MessageEvent) => {
      const msg = event.data.pluginMessage as SandboxMessage
      if (!msg) return

      if (msg.type === 'selection-changed') {
        setTextCount(msg.textCount)
        setImageCount(msg.imageCount)
      } else if (msg.type === 'fill-complete') {
        showToastMsg(`Filled ${msg.filled} layer${msg.filled !== 1 ? 's' : ''}${msg.skipped ? `, ${msg.skipped} skipped` : ''}`)
      } else if (msg.type === 'fill-error') {
        showToastMsg(msg.message)
      }
    }
    window.addEventListener('message', handler)
    return () => window.removeEventListener('message', handler)
  }, [])

  const showToastMsg = useCallback((text: string) => {
    setToast(text)
    setTimeout(() => setToast(null), 2500)
  }, [])

  const getOptions = useCallback((category: Category): GeneratorOptions => {
    const effectiveLocale = category === 'phone' ? phoneCountry : locale
    return {
      locale: effectiveLocale,
      gender,
      format: dateFormat,
      currency,
      avatarStyle,
      imageCategory,
    }
  }, [locale, phoneCountry, gender, dateFormat, currency, avatarStyle, imageCategory])

  const handleQuickFill = useCallback((category: Category) => {
    const msg: UIMessage = {
      type: 'fill-selection',
      category,
      options: getOptions(category),
    }
    parent.postMessage({ pluginMessage: msg }, '*')
  }, [getOptions])

  const handleAutoFill = useCallback(() => {
    const msg: UIMessage = {
      type: 'auto-fill',
      options: getOptions('name'),
    }
    parent.postMessage({ pluginMessage: msg }, '*')
  }, [getOptions])

  const hasText = textCount > 0
  const hasImage = imageCount > 0

  return (
    <div>
      <div class="container">
        {/* Text Fill */}
        <div class="section">
          <div class="section-title">Text Fill</div>
          <div class="quick-fill">
            {TEXT_CATEGORIES.map((cat) => (
              <button
                class="quick-btn"
                disabled={!hasText}
                onClick={() => handleQuickFill(cat.id)}
                title={`Fill with ${cat.label}`}
              >
                <span class="quick-btn-icon">{cat.icon}</span>
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Image Fill */}
        <div class="section">
          <div class="section-title">Image Fill</div>
          <div class="quick-fill quick-fill-2">
            {IMAGE_CATEGORIES.map((cat) => (
              <button
                class="quick-btn"
                disabled={!hasImage}
                onClick={() => handleQuickFill(cat.id)}
                title={`Fill with ${cat.label}`}
              >
                <span class="quick-btn-icon">{cat.icon}</span>
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Options — collapsible */}
        <div class="section">
          <div class="options-toggle" onClick={() => setShowOptions(!showOptions)}>
            <span class="options-toggle-label">Options</span>
            <span class={`options-toggle-arrow ${showOptions ? 'open' : ''}`}>▼</span>
          </div>

          {showOptions && (
            <div class="options">
              <div class="option-row">
                <span class="option-label">Name</span>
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
              <div class="option-row">
                <span class="option-label">Phone</span>
                <select class="option-select" value={phoneCountry} onChange={(e) => setPhoneCountry((e.target as HTMLSelectElement).value)}>
                  {PHONE_COUNTRIES.map((c) => <option value={c.value}>{c.label}</option>)}
                </select>
              </div>
              <div class="option-row">
                <span class="option-label">Date</span>
                <select class="option-select" value={dateFormat} onChange={(e) => setDateFormat((e.target as HTMLSelectElement).value)}>
                  {DATE_FORMATS.map((f) => <option value={f.value}>{f.label}</option>)}
                </select>
              </div>
              <div class="option-row">
                <span class="option-label">Currency</span>
                <select class="option-select" value={currency} onChange={(e) => setCurrency((e.target as HTMLSelectElement).value)}>
                  {CURRENCIES.map((c) => <option value={c.value}>{c.label}</option>)}
                </select>
              </div>

              <div class="divider" />

              <div class="option-row">
                <span class="option-label">Avatar</span>
                <select class="option-select" value={avatarStyle} onChange={(e) => setAvatarStyle((e.target as HTMLSelectElement).value)}>
                  {AVATAR_STYLES.map((s) => <option value={s.value}>{s.label}</option>)}
                </select>
              </div>
              <div class="option-row">
                <span class="option-label">Image</span>
                <select class="option-select" value={imageCategory} onChange={(e) => setImageCategory((e.target as HTMLSelectElement).value)}>
                  {IMG_CATEGORIES.map((c) => <option value={c.value}>{c.label}</option>)}
                </select>
              </div>
            </div>
          )}
        </div>

        <div class="divider" />

        {/* Auto Fill */}
        <div class="section">
          <div class="section-title">Auto Fill</div>
          <div class="auto-fill-hint">
            Fill by layer name:{' '}
            <span class="tag">#name</span>{' '}
            <span class="tag">#email</span>{' '}
            <span class="tag">#phone</span>{' '}
            <span class="tag">#date</span>{' '}
            <span class="tag">#price</span>
          </div>
          <button
            class="btn btn-secondary"
            disabled={!hasText}
            onClick={handleAutoFill}
          >
            Auto Fill by Layer Name
          </button>
        </div>
      </div>

      {/* Status bar */}
      <div class="status-bar">
        {(hasText || hasImage)
          ? [
              hasText ? `${textCount} text` : '',
              hasImage ? `${imageCount} shape` : '',
            ].filter(Boolean).join(', ') + ' selected'
          : 'Select layers to fill'
        }
      </div>

      {/* Toast */}
      {toast && <div class="toast success">{toast}</div>}
    </div>
  )
}

render(<App />, document.getElementById('app')!)
