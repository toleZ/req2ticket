import { Link } from 'react-router-dom'
import { Diamond } from 'lucide-react'

import { ticketsHref } from '@/components/home/home.helpers'
import { HomeSection } from '@/components/home/HomeSection/HomeSection'
import { SURFACE } from '@/components/home/HomeSection/HomeSection.styles'
import { Button } from '@/components/ui/Button/Button'
import { EmptyState } from '@/components/ui/EmptyState/EmptyState'
import { ProgressBar } from '@/components/ui/ProgressBar/ProgressBar'
import { cn } from '@/lib/cn'
import { projectPath } from '@/lib/navItems'
import { ACCENT_COLORS, findOption } from '@/lib/options'
import { summarizeTickets } from '@/lib/ticketStats'
import { BAR, COUNT, DOT, DOT_NONE, ITEM, NAME } from './EpicProgressList.styles'

/* "4 de 9", or how many it has when none is done yet. Cancelled tickets do not count, as on
   the Épicas page (summarizeTickets). */
function countText(stats) {
  if (stats.total === 0) return 'Sin tickets'
  if (stats.completed === 0) return `Sin empezar · ${stats.total} ${stats.total === 1 ? 'ticket' : 'tickets'}`
  return `${stats.completed} de ${stats.total}`
}

/**
 * The open epics, one line each with its progress bar. The name opens the epic's sheet
 * (`onSelectEpic`, held by the page); the count links to its tickets.
 *
 * `canCreate` (epics.manage) offers "Crear épica" when there is none open (`onCreate`).
 */
export function EpicProgressList({ projectKey, epics, tickets, canCreate, onSelectEpic, onCreate }) {
  const link = epics.length ? { to: projectPath(projectKey, 'epics'), text: 'Ver todas' } : null
  const meta = epics.length ? `${epics.length} ${epics.length === 1 ? 'abierta' : 'abiertas'}` : null

  return (
    <HomeSection title="Épicas" meta={meta} link={link}>
      {epics.length === 0 ? (
        <div className={SURFACE}>
          <EmptyState
            size="section"
            icon={Diamond}
            title="No hay épicas abiertas"
            description={
              canCreate
                ? 'Creá una para agrupar tickets que persiguen un mismo objetivo.'
                : 'Cuando alguien cree una, vas a ver acá su avance.'
            }
            action={
              canCreate ? (
                <Button size="sm" onClick={onCreate}>
                  Crear épica
                </Button>
              ) : null
            }
          />
        </div>
      ) : (
        <ul className={SURFACE}>
          {epics.map((epic) => {
            const stats = summarizeTickets(tickets.filter((ticket) => ticket.epicId === epic.id))
            const isComplete = stats.total > 0 && stats.completed === stats.total
            const accent = findOption(ACCENT_COLORS, epic.accentColor)

            return (
              <li key={epic.id} className={ITEM}>
                <span className={cn(DOT, accent?.dotClass ?? DOT_NONE)} aria-hidden="true" />
                <button type="button" className={NAME} title={epic.name} onClick={() => onSelectEpic(epic)}>
                  {epic.name}
                </button>
                <Link
                  to={ticketsHref(projectKey, { epic: epic.id })}
                  className={COUNT}
                  aria-label={`Tickets de ${epic.name}: ${countText(stats)}`}
                >
                  {countText(stats)}
                </Link>
                <ProgressBar
                  value={stats.completed}
                  max={stats.total}
                  size="sm"
                  tone={isComplete ? 'green' : 'blue'}
                  label={`${epic.name}: ${stats.completed} de ${stats.total} tickets hechos`}
                  className={BAR}
                />
              </li>
            )
          })}
        </ul>
      )}
    </HomeSection>
  )
}
