import { useNavigate } from 'react-router-dom'
import { Inbox } from 'lucide-react'

import { groupMine, ticketsHref } from '@/components/home/home.helpers'
import { HomeSection } from '@/components/home/HomeSection/HomeSection'
import { SURFACE } from '@/components/home/HomeSection/HomeSection.styles'
import { TicketSummaryList } from '@/components/tickets/TicketSummaryList/TicketSummaryList'
import { Badge } from '@/components/ui/Badge/Badge'
import { Button } from '@/components/ui/Button/Button'
import { EmptyState } from '@/components/ui/EmptyState/EmptyState'
import { cn } from '@/lib/cn'
import { projectPath } from '@/lib/navItems'
import { countsPoints } from '@/lib/ticketStats'
import { GROUP, GROUP_TITLE, GROUPS } from './MyWork.styles'

/**
 * Lo mío: my open tickets of the active sprint, one group per status, the work already started
 * first. A row opens the ticket's sheet (the page holds it, through `onSelectTicket`).
 *
 * `sprint` is the active one, or null; `tickets` are its tickets.
 */
export function MyWork({ projectKey, sprint, tickets, myId, onSelectTicket }) {
  const navigate = useNavigate()
  const groups = sprint ? groupMine(tickets, myId) : []
  const mine = groups.flatMap((group) => group.tickets)
  const points = mine.filter(countsPoints).reduce((sum, ticket) => sum + (ticket.points ?? 0), 0)

  const meta = mine.length
    ? `${mine.length} ${mine.length === 1 ? 'ticket' : 'tickets'}${points ? ` · ${points} pts` : ''}`
    : null
  const link = mine.length ? { to: ticketsHref(projectKey, { mine: 1, sprint: sprint.id }), text: 'Ver todos' } : null

  return (
    <HomeSection title="Lo mío" meta={meta} link={link}>
      {mine.length === 0 ? (
        <div className={SURFACE}>
          <EmptyState
            size="section"
            icon={Inbox}
            title={sprint ? 'No tenés tickets asignados en este sprint' : 'No hay un sprint activo'}
            description={
              sprint
                ? 'Cuando te asignen uno, aparece acá. Mientras, mirá qué queda en el Backlog.'
                : 'Cuando el equipo inicie un sprint, acá vas a ver tus tickets.'
            }
            action={
              <Button variant="neutral" size="sm" onClick={() => navigate(projectPath(projectKey, 'backlog'))}>
                Ver el Backlog
              </Button>
            }
          />
        </div>
      ) : (
        <div className={GROUPS}>
          {groups.map(({ status, tickets: groupTickets }) => (
            <div key={status.value} className={cn(SURFACE, GROUP)}>
              <p className={GROUP_TITLE}>
                <Badge tone={status.tone}>{status.label}</Badge>
                {groupTickets.length}
              </p>
              <TicketSummaryList tickets={groupTickets} showStatus={false} onSelectTicket={onSelectTicket} />
            </div>
          ))}
        </div>
      )}
    </HomeSection>
  )
}
