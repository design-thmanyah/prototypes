import type { CSSProperties, HTMLAttributes, ReactNode } from 'react'
import { Button } from './Controls'
import './Section.css'

export type SectionStyle = 'default' | 'highlighted' | 'related'

export interface SectionTab {
  label: ReactNode
  id: string
}

export interface SectionProps extends Omit<HTMLAttributes<HTMLElement>, 'title' | 'style'> {
  /** Default: the 16/20 bold title. Highlighted: the 24/28 bold title on a fade to black, 16 in. Related: two pills instead of a title. */
  style?: SectionStyle
  title?: ReactNode
  /** Related: the pills («مباشر الآن», «ذات صلة»); the active one white. */
  tabs?: SectionTab[]
  active?: string
  onTab?: (id: string) => void
  /** Highlighted: art behind the fade. */
  art?: string
  /** The `Content` slot: a row of cards that scrolls sideways, gap 16. */
  children?: ReactNode
  /** Extra inline style (named `css`, since `style` is the library's variant). */
  css?: CSSProperties
}

const TABS: SectionTab[] = [{ id: 'live', label: 'مباشر الآن' }, { id: 'related', label: 'ذات صلة' }]

/**
 * TDS Section (4088:3210): a title over the `Content` slot, gap 16. Default
 * sets the title at Title/md 16/20 bold; Highlighted at Headline/lg 24/28
 * bold, 16 in from the sides, on a fade from clear to black; Related swaps
 * the title for two 32 glass pills (white for the active one). The row runs
 * off the end edge and scrolls.
 */
export function Section({ style = 'default', title, tabs = TABS, active, onTab, art, children, css, className, ...rest }: SectionProps) {
  const on = active ?? tabs[0]?.id
  return (
    <section {...rest} style={css} className={`thm-m-sect${className ? ` ${className}` : ''}`} data-style={style}>
      {style === 'highlighted' && art && <img className="thm-m-sect__art" data-glass-art="" src={art} alt="" />}
      {style === 'related' ? (
        <div className="thm-m-sect__tabs" role="tablist">
          {tabs.map((t) => (
            <Button key={t.id} size="sm" glass hierarchy={t.id === on ? 'secondary' : 'tertiary'} role="tab" aria-selected={t.id === on} onPress={onTab ? () => onTab(t.id) : undefined}>{t.label}</Button>
          ))}
        </div>
      ) : (
        <h3 className="thm-m-sect__title">{title}</h3>
      )}
      <div className="thm-m-sect__content">{children}</div>
    </section>
  )
}
