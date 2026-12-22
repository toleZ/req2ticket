import { Link, useNavigate } from 'react-router-dom'
import { CalendarOff, TriangleAlert } from 'lucide-react'

import { remainingText } from '@/components/board/board.helpers'
import { OPEN_STATUS_FILTER, statusCounts, ticketsHref, unassignedCount } from '@/components/home/home.helpers'
import { HomeSection } from '@/components/home/HomeSection/HomeSection'
import { SURFACE } from '@/components/home/HomeSection/HomeSection.styles'
import { PERCENT, PERCENT_DONE } from '@/components/tickets/TicketBreakdown/TicketBreakdown.styles'
import { Badge } from '@/components/ui/Badge/Badge'
import { Button } from '@/components/ui/Button/Button'
import { EmptyState } from '@/components/ui/EmptyState/EmptyState'
import { ProgressBar } from '@/components/ui/ProgressBar/ProgressBar'
import { cn } from '@/lib/cn'
import { daysRemaining, formatDateRange } from '@/lib/dates'
import { projectPath } from '@/lib/navItems'
import { summarizeTickets } from '@/lib/ticketStats'
import { NONE } from '@/lib/urlFilters'
import {
  ALERT,
  ALERT_ICON,
  ALERT_LINK,
  CARD,
  DAYS,
  DAYS_OVERDUE,
  DAYS_STRONG,
  GOAL,
  LINE,
  PERCENT_NOTE,
  STATE_LINK,
  STATES,
} from './SprintOverview.styles'

/* How far the sprint got. By points, against the API's committed points, like the board's
   header; a sprint with nothing estimated falls back to tickets, so it never reads 0% of 0. */
function progressOf(sprint, stats) {
  if (sprint.committedPoints > 0) {
    return {
      value: stats.pointsCompleted,
      max: sprint.committedPoints,
      note: `${stats.pointsCompleted} de ${sprint.committedPoints} pts hechos`,
    }
  }
  return { value: stats.completed, max: stats.total, note: `${stats.completed} de ${stats.total} tickets hechos` }
}

/**
 * The active sprint at a glance: its goal, how much is done, the days left, and how many
 * tickets sit in each status. Every count links to the Tickets page filtered to it.
 *
 * `showUnassigned` adds the line about open tickets with nobody on them, for whoever plans
 * (sprints.manage or epics.manage); `canAssign` decides whether its link says "Asignar" or
 * just "Ver". `canPlan` (sprints.manage) offers "Ir al Backlog" when there is no sprint.
 */
export function SprintOverview({ projectKey, sprint, tickets, canPlan, showUnassigned, canAssign }) {
  const navigate = useNavigate()

  if (!sprint) {
    return (
      <HomeSection title="Sprint">
        <div className={SURFACE}>
          <EmptyState
            size="section"
            icon={CalendarOff}
            title="No hay un sprint activo"
            description={
              canPlan
                ? 'Iniciá uno planificado para ver acá su avance.'
                : 'Cuando el equipo inicie uno, vas a ver acá su avance.'
            }
            action={
              canPlan ? (
                <Button size="sm" onClick={() => navigate(projectPath(projectKey, 'backlog'))}>
                  Ir al Backlog
                </Button>
              ) : null
            }
          />
        </div>
      </HomeSection>
    )
  }

  const stats = summarizeTickets(tickets)
  const progress = progressOf(sprint, stats)
  const percent = progress.max > 0 ? Math.round((progress.value / progress.max) * 100) : 0
  const days = daysRemaining(sprint.endDate)
  const unassigned = showUnassigned ? unassignedCount(tickets) : 0

  return (
    <HomeSection title={sprint.name} link={{ to: projectPath(projectKey, 'board'), text: 'Ir al tablero' }}>
      <div className={cn(SURFACE, CARD)}>
        {sprint.goal && <p className={GOAL}>{sprint.goal}</p>}

        <div className={LINE}>
          <p>
            <span className={cn(PERCENT, percent === 100 && PERCENT_DONE)}>{percent}%</span>
            <span className={PERCENT_NOTE}>{progress.note}</span>
          </p>
          <p className={DAYS}>
            <span className={days < 0 ? DAYS_OVERDUE : DAYS_STRONG}>{remainingText(days)}</span>
            <br />
            {formatDateRange(sprint.startDate, sprint.endDate)}
          </p>
        </div>
        <ProgressBar
          value={progress.value}
          max={progress.max}
          tone={percent === 100 ? 'green' : 'blue'}
          label={`${sprint.name}: ${progress.note}`}
        />

        {stats.all > 0 && (
          <ul className={STATES} aria-label="Tickets del sprint por estado">
            {statusCounts(tickets).map(({ status, count }) => (
              <li key={status.value}>
                <Link
                  to={ticketsHref(projectKey, { sprint: sprint.id, status: status.value })}
                  className={STATE_LINK}
                  aria-label={`${count} ${count === 1 ? 'ticket' : 'tickets'} en ${status.label}`}
                >
                  <Badge tone={status.tone}>
                    {status.label} {count}
                  </Badge>
                </Link>
              </li>
            ))}
          </ul>
        )}

        {unassigned > 0 && (
          <p className={ALERT}>
            <TriangleAlert className={ALERT_ICON} aria-hidden="true" />
            <span>
              <strong className="font-semibold text-label">
                {unassigned} {unassigned === 1 ? 'ticket' : 'tickets'}
              </strong>{' '}
              del sprint {unassigned === 1 ? 'está' : 'están'} sin asignar.
            </span>
            <Link
              to={ticketsHref(projectKey, { sprint: sprint.id, assignee: NONE, status: OPEN_STATUS_FILTER })}
              className={ALERT_LINK}
            >
              {canAssign ? 'Asignar' : 'Ver'}
            </Link>
          </p>
        )}
      </div>
    </HomeSection>
  )
}
