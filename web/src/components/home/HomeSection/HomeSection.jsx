import { useId } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

import { HEAD, LINK, LINK_ARROW, META, TITLE } from './HomeSection.styles'

/**
 * One block of Inicio: its title, a short count beside it ("5 tickets · 13 pts"), and on the
 * right a link to the page that shows all of it. `meta` and `link` are optional.
 *
 *     <HomeSection title="Lo mío" meta="5 tickets" link={{ to: '/p/R2T/tickets?mine=1', text: 'Ver todos' }}>
 */
export function HomeSection({ title, meta, link, children }) {
  const headingId = useId()

  return (
    <section aria-labelledby={headingId} className="min-w-0">
      <div className={HEAD}>
        <h2 id={headingId} className={TITLE}>
          {title}
        </h2>
        {meta && <p className={META}>{meta}</p>}
        {link && (
          <Link to={link.to} className={LINK}>
            {link.text}
            <ArrowRight className={LINK_ARROW} aria-hidden="true" />
          </Link>
        )}
      </div>
      {children}
    </section>
  )
}
