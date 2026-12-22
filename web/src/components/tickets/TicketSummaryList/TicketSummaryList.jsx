import { TicketTypeIcon } from '@/components/tickets/TicketTypeIcon/TicketTypeIcon'
import { Badge } from '@/components/ui/Badge/Badge'
import { pointsText } from '@/lib/backlogFilters'
import { findOption, TICKET_STATUS_OPTIONS } from '@/lib/options'
import { revealProps } from '@/lib/reveal'
import { CODE, POINTS, ROW, TITLE } from './TicketSummaryList.styles'

/* Same rule as TicketRow: no background on hover. Here the row also reaches the panel's right
   edge, so the grey band crossed the full width to point at something you read on the left. */

/**
 * A compact listing of tickets: the Backlog page's block of tickets with no sprint, and Inicio's
 * Lo mío. The expanded epic and sprint rows used to draw it too; they now show
 * TicketBreakdown, whose list borrows this one's look.
 *
 * Each row opens the ticket: `onSelectTicket` arrives from the page, which is the one holding
 * the modal. `showStatus={false}` drops the status badge where the list is already one status
 * (Lo mío groups by it); the screen reader label still says it.
 *
 * The rows carry no padding of their own: the hover paints nothing, so there is no box that
 * needs air inside it and the text stays aligned with the rest of the panel.
 */
export function TicketSummaryList({ tickets, revealFrom = null, showStatus = true, onSelectTicket }) {
  return (
    <ul className="flex flex-col gap-1.5">
      {tickets.map((ticket, index) => {
        const status = findOption(TICKET_STATUS_OPTIONS, ticket.status)

        return (
          <li key={ticket.id} {...revealProps(index, revealFrom)}>
            {/* Same as in TicketRow: the label reads the row in order, saying what each
                piece is, instead of the chips run together. */}
            <button
              type="button"
              onClick={() => onSelectTicket(ticket)}
              aria-label={[`Abrir ${ticket.code}: ${ticket.title}`, status?.label, pointsText(ticket)]
                .filter(Boolean)
                .join(' · ')}
              className={ROW}
            >
              <TicketTypeIcon type={ticket.type} className="size-3.5" />
              <span className={CODE}>{ticket.code}</span>
              <span className={TITLE} title={ticket.title}>
                {ticket.title}
              </span>
              {showStatus && status && <Badge tone={status.tone}>{status.label}</Badge>}
              <span className={POINTS}>
                {pointsText(ticket)}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
