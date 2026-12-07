import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Glass } from './LiquidGlass'
import { Icon } from '../../parts/Icon'
import { press } from '../press'
import './Keyboard.css'

// TDS Mobile Library, 􀇳 Keyboard (3532:46369): the iOS 26 system keyboard on
// its Liquid Glass sheet, as the library draws it for iPhone (3532:46371),
// iPhone Duo (3532:46704: outer and inner display, portrait and landscape)
// and iPad (3532:47389). Keys are white 17% on the glass, return is blue on
// the iPhone's default keyboard, and the date and year pickers are wheels.
// The library draws the English (QWERTY) layout; `layout="ar"` swaps in
// Apple's Arabic letters (eleven a row, no shift) on the same geometry.
// Keys sit in screen order whatever the page's direction.

export type IOSKeyboardType = 'default' | 'shift' | 'punctuation' | 'numeric' | 'email' | 'otp' | 'phone' | 'date-picker' | 'year-picker'
export type IOSKeyboardDevice = 'iphone' | 'duo' | 'ipad'

export interface IOSDate {
  /** 1 to 12. */
  month: number
  day: number
  year: number
}

export interface IOSKeyboardProps {
  /** The library's Type. iPhone: Default, Email, OTP, Phone, Date Picker, Year Picker (Shift, Punctuation and Numeric draw on the iPhone's geometry too). Duo: Default, Shift, Punctuation, Numeric, OTP, Phone, Date Picker, Year Picker. iPad: Default, Shift. */
  type?: IOSKeyboardType
  device?: IOSKeyboardDevice
  /** Duo: which screen. */
  display?: 'outer' | 'inner'
  /** Duo: the hinge's orientation. */
  orientation?: 'portrait' | 'landscape'
  /** `ar` (the default on iPhone and Duo: the package is Arabic first): Apple's Arabic letters, Arabic month names in the date picker. `en`: the library's QWERTY, as Figma draws it (the iPad's only layout). */
  layout?: 'en' | 'ar'
  /** The predictive bar (Duo's Show Suggestions). On by default. */
  showSuggestions?: boolean
  /** Duo landscape: the camera punch-out in the mic column. */
  showCamera?: boolean
  /** iPad: the shortcuts and suggestions bar (Show Bar). On by default. */
  showBar?: boolean
  /** The three predictions, in screen order. */
  suggestions?: [ReactNode, ReactNode, ReactNode]
  /** OTP: the code offered in the bar, and its sender. */
  otp?: { from: ReactNode; code: ReactNode }
  /**
   * A key pressed: a character (' ' for space), or 'delete', 'return',
   * 'emoji', 'dictation', 'dismiss', 'tab', 'undo', 'redo', 'paste',
   * 'passwords', a suggestion's text. Shift and the 123 / ABC / #+= keys
   * switch the keyboard by themselves and report 'shift' / 'mode'.
   */
  onKey?: (key: string) => void
  /** Date Picker: the date on the wheels; with `onDateChange` the wheels turn. */
  date?: IOSDate
  onDateChange?: (date: IOSDate) => void
  /** Year Picker. */
  year?: number
  onYearChange?: (year: number) => void
  className?: string
  style?: CSSProperties
}

const LETTERS = {
  en: ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'],
  ar: ['ضصثقفغعهخحج', 'شسيبلاتنمكة', 'ءظطذدزروى'],
} as const
const NUMERIC = [[...'1234567890'], ['-', '/', ':', ';', '(', ')', '$', '&', '@', '“'], ['.', ',', '?', '!', '’']]
const PUNCT = [[...'[]{}#%^*+='], ['_', '\\', '|', '~', '<', '>', '€', '£', '¥', '·'], ['.', ',', '?', '!', '’']]
/** iPad: each letter's alternate, drawn above it. */
const IPAD_ALT: Record<string, string> = {
  q: '1', w: '2', e: '3', r: '4', t: '5', y: '6', u: '7', i: '8', o: '9', p: '0',
  a: '@', s: '#', d: '$', f: '&', g: '*', h: '(', j: ')', k: '’', l: '”',
  z: '%', x: '-', c: '+', v: '=', b: '/', n: ';', m: ':', ',': '!', '.': '?',
}
const PHONE_SUB = ['', 'ABC', 'DEF', 'GHI', 'JKL', 'MNO', 'PQRS', 'TUV', 'WXYZ']
const MONTHS = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
}

type GlyphName = 'shift' | 'shift-on' | 'delete' | 'return' | 'emoji' | 'mic' | 'tab' | 'caps' | 'dismiss' | 'undo' | 'redo' | 'paste'

/** SF Symbols the library uses, redrawn (the private-use glyphs need SF Pro). */
export function KeyGlyph({ name, size = 24 }: { name: GlyphName; size?: number }) {
  const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }
  const svg = (children: ReactNode, vb = '0 0 24 24') => (
    <svg viewBox={vb} width={size} height={size} aria-hidden className="thm-m-kb__glyph">{children}</svg>
  )
  switch (name) {
    case 'shift':
    case 'shift-on':
      return svg(<path d="M12 3.4 3.2 12.3h4.9v7.9h7.8v-7.9h4.9Z" {...line} fill={name === 'shift-on' ? 'currentColor' : 'none'} />)
    case 'caps':
      return svg(<><path d="M12 2.8 4.3 10.6h4.2v5.8h7v-5.8h4.2Z" {...line} /><path d="M8.5 20.4h7" {...line} /></>)
    case 'delete':
      return svg(<><path d="M8.4 4.8h11.4a2.2 2.2 0 0 1 2.2 2.2v10a2.2 2.2 0 0 1-2.2 2.2H8.4L2.4 12Z" {...line} /><path d="m11 9 6 6m0-6-6 6" {...line} /></>)
    case 'return':
      return svg(<><path d="M19.6 5.2v6.2a2.4 2.4 0 0 1-2.4 2.4H5" {...line} /><path d="m9.2 9.6-4.4 4.2 4.4 4.2" {...line} /></>)
    case 'tab':
      return svg(<><path d="M3 12h13.5M12.4 7.6l4.4 4.4-4.4 4.4M20.5 6v12" {...line} /></>)
    case 'emoji':
      return svg(<><circle cx="12" cy="12" r="9.6" {...line} /><circle cx="9" cy="10" r="1.25" fill="currentColor" /><circle cx="15" cy="10" r="1.25" fill="currentColor" /><path d="M7.6 13.8c.9 2.2 2.5 3.4 4.4 3.4s3.5-1.2 4.4-3.4Z" {...line} fill="currentColor" /></>)
    case 'mic':
      return svg(<><rect x="8.6" y="2.6" width="6.8" height="11.6" rx="3.4" fill="currentColor" /><path d="M5.4 11.2a6.6 6.6 0 0 0 13.2 0M12 17.8v3.6" {...line} /></>)
    case 'dismiss':
      return svg(<><rect x="2.6" y="3.4" width="18.8" height="11.8" rx="2.2" {...line} /><path d="M6 7h.01M9.3 7h.01M12.6 7h.01M15.9 7h.01M6 10.2h.01M18 10.2h.01M8.6 12.2h6.8M9 18.6l3 2.4 3-2.4" {...line} strokeWidth={1.6} /><path d="M9.3 10.2h5.4" {...line} /></>)
    case 'undo':
      return svg(<><path d="M9 14.6 4.4 10 9 5.4" {...line} /><path d="M4.8 10h9.4a5.4 5.4 0 0 1 0 10.8H11" {...line} /></>)
    case 'redo':
      return svg(<><path d="m15 14.6 4.6-4.6L15 5.4" {...line} /><path d="M19.2 10H9.8a5.4 5.4 0 0 0 0 10.8H13" {...line} /></>)
    case 'paste':
      return svg(<><rect x="7.2" y="2.8" width="12" height="15" rx="2" {...line} /><path d="M4.8 6.4v12.8a2 2 0 0 0 2 2h9.4" {...line} /><path d="M10.4 7.6h5.6M10.4 11h5.6" {...line} /></>)
  }
}

/** A Duo / iPhone keyboard's geometry, by the library's frames. */
function variantOf(device: IOSKeyboardDevice, display: 'outer' | 'inner', orientation: 'portrait' | 'landscape') {
  if (device === 'duo') return `duo-${display}-${orientation}` as const
  return device
}

/**
 * The iOS keyboard from the TDS Mobile Library, every device and type. Pass
 * `onKey` and the keys type; shift and the mode keys switch by themselves.
 */
export function IOSKeyboard({
  type = 'default', device = 'iphone', display = 'outer', orientation = 'portrait', layout: askedLayout,
  showSuggestions = true, showCamera = false, showBar = true, suggestions, otp, onKey,
  date, onDateChange, year, onYearChange, className, style,
}: IOSKeyboardProps) {
  const layout = askedLayout ?? (device === 'ipad' ? 'en' : 'ar')
  const [cur, setCur] = useState(type)
  useEffect(() => setCur(type), [type])
  const variant = variantOf(device, display, orientation)
  const ar = layout === 'ar' && device !== 'ipad'
  const key = (k: string, label?: string) => press(onKey ? () => onKey(k) : undefined, label ?? k)
  const mode = (to: IOSKeyboardType, k = 'mode') => press(() => { setCur(to); onKey?.(k) }, k)
  // Duo's narrow types reuse the iPhone's frames at the Duo's width
  const small = cur === 'otp' || cur === 'phone' || cur === 'date-picker' || cur === 'year-picker'
  const common = {
    className: `thm-m-kb${className ? ` ${className}` : ''}`,
    'data-device': device,
    'data-variant': variant,
    'data-type': cur,
    'data-layout': ar ? 'ar' : 'en',
    'data-small': small || undefined,
    dir: 'ltr' as const,
    style,
  }

  if (cur === 'otp' || cur === 'phone') {
    return (
      <Glass material="large" radius={27} {...common}>
        {cur === 'otp' && (
          <div className="thm-m-kb__bar thm-m-kb__bar--otp">
            <span className="thm-m-kb__sep" />
            <span className="thm-m-kb__otp" {...key(String(otp?.code ?? '123456'), 'رمز التحقق')}>
              <span className="thm-m-kb__otp-from">{otp?.from ?? 'Thmanyah'}</span>
              <bdi>{otp?.code ?? '123456'}</bdi>
            </span>
            <span className="thm-m-kb__sep" />
          </div>
        )}
        <div className="thm-m-kb__pad">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
            <span key={n} className="thm-m-kb__key thm-m-kb__key--num" {...key(String(n))}>
              <span className="thm-m-kb__digit">{n}</span>
              <span className="thm-m-kb__letters">{PHONE_SUB[n - 1] || ' '}</span>
            </span>
          ))}
          <span />
          <span className="thm-m-kb__key thm-m-kb__key--num thm-m-kb__key--zero" {...key('0')}><span className="thm-m-kb__digit">0</span></span>
          <span className="thm-m-kb__key thm-m-kb__key--bare" {...key('delete', 'حذف')}><KeyGlyph name="delete" size={26} /></span>
        </div>
      </Glass>
    )
  }

  if (cur === 'date-picker' || cur === 'year-picker') {
    const d = date ?? { month: 5, day: 31, year: 1998 }
    const y = year ?? 1998
    const days = new Date(d.year, d.month, 0).getDate()
    return (
      <Glass material="large" radius={27} {...common}>
        <div className="thm-m-kb__wheels">
          <span className="thm-m-kb__band" />
          {cur === 'date-picker' ? (
            <>
              <Wheel col="month" items={MONTHS[ar ? 'ar' : 'en']} index={d.month - 1} onChange={onDateChange ? (i) => onDateChange({ ...d, month: i + 1, day: Math.min(d.day, new Date(d.year, i + 1, 0).getDate()) }) : undefined} cyclic />
              <Wheel col="day" items={Array.from({ length: days }, (_, i) => String(i + 1))} index={d.day - 1} onChange={onDateChange ? (i) => onDateChange({ ...d, day: i + 1 }) : undefined} cyclic />
              <Wheel col="year" items={years} index={d.year - YEAR0} onChange={onDateChange ? (i) => onDateChange({ ...d, year: YEAR0 + i }) : undefined} />
            </>
          ) : (
            <Wheel col="only" items={years} index={y - YEAR0} onChange={onYearChange ? (i) => onYearChange(YEAR0 + i) : undefined} />
          )}
        </div>
      </Glass>
    )
  }

  if (device === 'ipad') return <IPadKeyboard shift={cur === 'shift'} showBar={showBar} suggestions={suggestions} onKey={onKey} common={common} />

  // Letters, numbers and punctuation (and Email)
  const shifted = cur === 'shift'
  const letters = cur === 'default' || cur === 'shift' || cur === 'email'
  const rows: string[][] = letters ? LETTERS[ar ? 'ar' : 'en'].map((r) => [...r].map((c) => (shifted ? c.toUpperCase() : c))) : cur === 'numeric' ? NUMERIC : PUNCT
  const type1 = (c: string) => press(() => { onKey?.(c); if (shifted) setCur('default') }, c)
  const k = (c: string, i: number) => (
    <span key={i} className="thm-m-kb__key" {...type1(c)}>{c}</span>
  )
  const landscape = variant === 'duo-outer-landscape' || variant === 'duo-inner-landscape'
  const outerPortrait = variant === 'duo-outer-portrait'
  const below = variant === 'iphone' || variant === 'duo-inner-portrait'
  const modeLabel = letters ? '123' : ar ? 'أ ب ت' : 'ABC'
  const word = suggestions ?? (device === 'duo' ? ['“Design”', 'Designs', 'Designed'] : ['“The”', 'Thmanyah', 'to'])
  return (
    <Glass material="large" radius={27} {...common}>
      {cur === 'email' ? (
        <div className="thm-m-kb__bar">
          <span className="thm-m-kb__sep" />
          <span className="thm-m-kb__passwords" {...key('passwords', 'كلمات السر')}><Icon name="key-fill" size={18} />Passwords</span>
          <span className="thm-m-kb__sep" />
        </div>
      ) : showSuggestions ? (
        <div className="thm-m-kb__bar">
          {word.map((w, i) => (
            <span key={i} className="thm-m-kb__slot">
              {i > 0 && <span className="thm-m-kb__sep" />}
              <span className="thm-m-kb__suggest" {...key(typeof w === 'string' ? w : String(i), typeof w === 'string' ? w : undefined)}>{w}</span>
            </span>
          ))}
        </div>
      ) : (
        <div className="thm-m-kb__bar thm-m-kb__bar--empty" />
      )}
      <div className="thm-m-kb__main">
        {landscape && (
          <span className="thm-m-kb__side">
            <span className="thm-m-kb__icon" {...key('emoji', 'إيموجي')}><KeyGlyph name="emoji" size={28} /></span>
          </span>
        )}
        <div className="thm-m-kb__keys">
          <div className="thm-m-kb__row" data-row="0">{rows[0].map(k)}</div>
          <div className="thm-m-kb__row" data-row="1" data-full={!letters || ar || undefined}>{rows[1].map(k)}</div>
          <div className="thm-m-kb__row" data-row="2">
            {letters && !ar && (
              <span className="thm-m-kb__key thm-m-kb__key--side" {...press(() => { setCur(shifted ? 'default' : 'shift'); onKey?.('shift') }, 'shift')}>
                <KeyGlyph name={shifted ? 'shift-on' : 'shift'} />
              </span>
            )}
            {!letters && (
              <span className="thm-m-kb__key thm-m-kb__key--side thm-m-kb__key--label" {...mode(cur === 'numeric' ? 'punctuation' : 'numeric')}>
                {cur === 'numeric' ? '#+=' : '123'}
              </span>
            )}
            <span className="thm-m-kb__mid" data-wide={!letters || undefined}>{rows[2].map(k)}</span>
            <span className="thm-m-kb__key thm-m-kb__key--side thm-m-kb__key--delete" {...key('delete', 'حذف')}><KeyGlyph name="delete" /></span>
          </div>
          <div className="thm-m-kb__row thm-m-kb__row--bottom" data-row="3">
            {outerPortrait && <span className="thm-m-kb__icon" {...key('emoji', 'إيموجي')}><KeyGlyph name="emoji" size={22} /></span>}
            <span className="thm-m-kb__key thm-m-kb__key--mode thm-m-kb__key--label" {...mode(letters ? 'numeric' : 'default')}>{modeLabel}</span>
            {cur === 'email' ? (
              <span className="thm-m-kb__space-group">
                <span className="thm-m-kb__key thm-m-kb__key--space" {...key(' ', 'مسافة')} />
                <span className="thm-m-kb__key thm-m-kb__key--at" {...type1('@')}>@</span>
                <span className="thm-m-kb__key thm-m-kb__key--at" {...type1('.')}>.</span>
              </span>
            ) : (
              <span className="thm-m-kb__key thm-m-kb__key--space" {...key(' ', 'مسافة')}>{ar && 'مسافة'}</span>
            )}
            <span className="thm-m-kb__key thm-m-kb__key--mode thm-m-kb__key--return" data-blue={(variant === 'iphone' && (cur === 'default' || cur === 'shift')) || undefined} {...key('return', 'إدخال')}>
              <KeyGlyph name="return" />
            </span>
            {outerPortrait && <span className="thm-m-kb__icon" {...key('dictation', 'إملاء')}><KeyGlyph name="mic" size={24} /></span>}
          </div>
        </div>
        {landscape && (
          <span className="thm-m-kb__side">
            {showCamera && variant === 'duo-outer-landscape' ? <span className="thm-m-kb__camera" aria-hidden /> : <span className="thm-m-kb__icon" {...key('dictation', 'إملاء')}><KeyGlyph name="mic" size={28} /></span>}
          </span>
        )}
      </div>
      {below && (
        <div className="thm-m-kb__below">
          <span className="thm-m-kb__icon" {...key('emoji', 'إيموجي')}><KeyGlyph name="emoji" size={variant === 'iphone' ? 27 : 28} /></span>
          <span className="thm-m-kb__icon" {...key('dictation', 'إملاء')}><KeyGlyph name="mic" size={28} /></span>
        </div>
      )}
    </Glass>
  )
}

function IPadKeyboard({ shift, showBar, suggestions, onKey, common }: { shift: boolean; showBar: boolean; suggestions?: [ReactNode, ReactNode, ReactNode]; onKey?: (k: string) => void; common: Record<string, unknown> }) {
  const key = (k: string, label?: string) => press(onKey ? () => onKey(k) : undefined, label ?? k)
  const word = suggestions ?? (shift ? ['“THE”', 'THE', 'TO'] : ['“Design”', 'Designs', 'Designed'])
  const letter = (c: string) => (
    <span key={c} className="thm-m-kb__key thm-m-kb__key--alt" {...key(c)}>
      <span className="thm-m-kb__alt">{IPAD_ALT[c]}</span>
      <span className="thm-m-kb__char">{c}</span>
    </span>
  )
  const side = (cls: string, k: string, label: string, child: ReactNode, end?: boolean) => (
    <span className={`thm-m-kb__key thm-m-kb__key--fn ${cls}`} data-end={end || undefined} {...key(k, label)}>{child}</span>
  )
  return (
    <Glass material="large" radius={27} {...(common as object)} data-bar={showBar || undefined}>
      {showBar && (
        <div className="thm-m-kb__ipad-bar">
          <span className="thm-m-kb__tools">
            <span {...key('undo', 'تراجع')}><KeyGlyph name="undo" size={22} /></span>
            <span {...key('redo', 'إعادة')}><KeyGlyph name="redo" size={22} /></span>
            <span {...key('paste', 'لصق')}><KeyGlyph name="paste" size={22} /></span>
          </span>
          <span className="thm-m-kb__bar thm-m-kb__bar--ipad">
            {word.map((w, i) => (
              <span key={i} className="thm-m-kb__slot">
                {i > 0 && <span className="thm-m-kb__sep" />}
                <span className="thm-m-kb__suggest" {...key(typeof w === 'string' ? w : String(i))}>{w}</span>
              </span>
            ))}
          </span>
        </div>
      )}
      <div className="thm-m-kb__keys thm-m-kb__keys--ipad">
        <div className="thm-m-kb__row">
          {side('thm-m-kb__key--tab', 'tab', 'جدولة', <KeyGlyph name="tab" size={22} />)}
          <span className="thm-m-kb__mid">{[...'qwertyuiop'].map(letter)}</span>
          {side('thm-m-kb__key--del', 'delete', 'حذف', <KeyGlyph name="delete" size={24} />, true)}
        </div>
        <div className="thm-m-kb__row">
          {side('thm-m-kb__key--caps', 'caps', 'الأحرف الكبيرة', <KeyGlyph name="caps" size={22} />)}
          <span className="thm-m-kb__mid">{[...'asdfghjkl'].map(letter)}</span>
          {side('thm-m-kb__key--enter', 'return', 'إدخال', <KeyGlyph name="return" size={24} />, true)}
        </div>
        <div className="thm-m-kb__row">
          {side('thm-m-kb__key--lshift', 'shift', 'shift', <KeyGlyph name="shift" size={22} />)}
          <span className="thm-m-kb__mid">{[...'zxcvbnm,.'].map(letter)}</span>
          {side('thm-m-kb__key--rshift', 'shift', 'shift', <KeyGlyph name="shift" size={22} />, true)}
        </div>
        <div className="thm-m-kb__row">
          {side('thm-m-kb__key--emoji', 'emoji', 'إيموجي', <KeyGlyph name="emoji" size={22} />)}
          {side('thm-m-kb__key--emoji', 'mode', '.?123', '.?123')}
          {side('thm-m-kb__key--dict', 'dictation', 'إملاء', <KeyGlyph name="mic" size={22} />)}
          <span className="thm-m-kb__key thm-m-kb__key--space" {...key(' ', 'مسافة')} />
          {side('thm-m-kb__key--num123', 'mode', '.?123', '.?123', true)}
          {side('thm-m-kb__key--close', 'dismiss', 'إخفاء لوحة المفاتيح', <KeyGlyph name="dismiss" size={24} />, true)}
        </div>
      </div>
    </Glass>
  )
}

const YEAR0 = 1900
const years = Array.from({ length: 201 }, (_, i) => String(YEAR0 + i))
// The wheel's seven rows, centre out: size, height (the library's numbers)
const ROW = [
  { fs: 22.17, h: 26 },
  { fs: 18.37, h: 22 },
  { fs: 14.57, h: 17 },
  { fs: 11.4, h: 14 },
]

/**
 * One column of the iOS wheel picker (`.atm_wheelPicker`): seven rows,
 * 22 / 18 / 14.6 / 11.4 from the middle out, 35% except the middle one,
 * gap 4. Scroll, drag, the arrow keys or a click on a row turn it.
 */
function Wheel({ items, index, onChange, col, cyclic }: { items: string[]; index: number; onChange?: (i: number) => void; col: 'month' | 'day' | 'year' | 'only'; cyclic?: boolean }) {
  const n = items.length
  const at = (i: number) => (cyclic ? ((i % n) + n) % n : i)
  const step = (by: number) => {
    if (!onChange) return
    const next = cyclic ? at(index + by) : Math.max(0, Math.min(n - 1, index + by))
    if (next !== index) onChange(next)
  }
  const acc = useRef(0)
  const drag = useRef<number | null>(null)
  return (
    <div
      className="thm-m-kb__wheel"
      data-col={col}
      role="spinbutton"
      aria-valuetext={items[index]}
      tabIndex={onChange ? 0 : undefined}
      data-cursor={onChange ? 'hand' : undefined}
      onWheel={(e) => {
        acc.current += e.deltaY
        if (Math.abs(acc.current) > 28) {
          step(Math.sign(acc.current))
          acc.current = 0
        }
      }}
      onPointerDown={(e) => { drag.current = e.clientY }}
      onPointerMove={(e) => {
        if (drag.current === null) return
        const dy = drag.current - e.clientY
        if (Math.abs(dy) > 22) { step(Math.sign(dy)); drag.current = e.clientY }
      }}
      onPointerUp={() => { drag.current = null }}
      onPointerLeave={() => { drag.current = null }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowDown') { e.preventDefault(); step(1) }
        if (e.key === 'ArrowUp') { e.preventDefault(); step(-1) }
      }}
    >
      {[-3, -2, -1, 0, 1, 2, 3].map((o) => {
        const i = cyclic ? at(index + o) : index + o
        const r = ROW[Math.abs(o)]
        const text = i >= 0 && i < n ? items[i] : ''
        return (
          <span
            key={o}
            className="thm-m-kb__item"
            data-on={o === 0 || undefined}
            style={{ height: r.h, fontSize: r.fs }}
            onClick={() => o && step(o)}
          >
            <bdi>{text}</bdi>
          </span>
        )
      })}
    </div>
  )
}
