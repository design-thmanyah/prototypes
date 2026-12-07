import type { HTMLAttributes, ReactNode } from 'react'
import { Icon } from '../../parts/Icon'
import { press } from '../press'
import './Footer.css'

const LINKS = ['عن ثمانية', 'التواصل', 'تفعيل القسائم', 'سياسة الخصوصية', 'شروط الاستخدام', 'اسأل ثمانية']
// In reading order: in Arabic YouTube sits nearest the copyright, Facebook
// beside the language button, as the file draws it
const SOCIAL = [
  { id: 'youtube', label: 'يوتيوب' },
  { id: 'x', label: 'إكس' },
  { id: 'instagram', label: 'إنستقرام' },
  { id: 'facebook', label: 'فيسبوك' },
] as const

export type SocialId = (typeof SOCIAL)[number]['id']

export interface SiteFooterProps extends HTMLAttributes<HTMLDivElement> {
  links?: ReactNode[]
  copyright?: ReactNode
  /** The language button's label: «English» on an Arabic page, «عربي» on an English one. */
  language?: ReactNode
  /** desktop 1440 (padding 80/48), mobile: the links stacked, the copyright under the icons. */
  size?: 'desktop' | 'mobile'
  onLink?: (index: number) => void
  onLanguage?: () => void
  onSocial?: (id: SocialId) => void
}

/**
 * TDS Web Footer: black, 80/48 padding, a 1116 column at the start. The
 * wordmark (32 high) over a row of links (14/20 at 75%, medium and white
 * when hovered), a 12% rule, then the copyright at 50% at the start and,
 * at the end, the four social glyphs (16, at 75%, white when hovered) and
 * then the language button with the globe. Targets `footer-<i>`,
 * `footer-lang`, `social-<id>`.
 */
export function SiteFooter({ links = LINKS, copyright = 'جميع الحقوق محفوظة لشركة ثمانية للنشر والتوزيع ©', language = 'English', size = 'desktop', onLink, onLanguage, onSocial, className, ...rest }: SiteFooterProps) {
  return (
    <footer {...rest} className={`thm-web-footer${className ? ` ${className}` : ''}`} data-size={size}>
      <div className="thm-web-footer__inner">
        <div className="thm-web-footer__links">
          <span className="thm-wordmark thm-web-footer__logo" role="img" aria-label="ثمانية" />
          <div className="thm-web-footer__row">
            {links.map((l, i) => (
              <span key={i} className="thm-web-footer__link" data-target={`footer-${i}`} data-cursor="hand" {...press(onLink ? () => onLink(i) : undefined)}>{l}</span>
            ))}
          </div>
        </div>
        <div className="thm-web-footer__credits">
          <span className="thm-web-footer__rule" />
          <div className="thm-web-footer__bar">
            <span className="thm-web-footer__copy">{copyright}</span>
            <div className="thm-web-footer__end">
              <span className="thm-web-footer__social">
                {SOCIAL.map((s) => (
                  <span key={s.id} className="thm-web-footer__icon" data-target={`social-${s.id}`} data-cursor="hand" {...press(onSocial ? () => onSocial(s.id) : undefined, s.label)}>
                    <Icon name={s.id} size={16} />
                  </span>
                ))}
              </span>
              <span className="thm-web-footer__lang" data-target="footer-lang" data-cursor="hand" {...press(onLanguage)}>
                <span lang={language === 'English' ? 'en' : undefined}>{language}</span>
                <Icon name="globe" size={16} />
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
