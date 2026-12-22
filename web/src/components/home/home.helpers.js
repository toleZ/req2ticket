import { TICKET_CANCELLED, TICKET_STATUS_OPTIONS, isOpenStatus } from '@/lib/options'
import { projectPath } from '@/lib/navItems'

/* Lo mío shows what needs you first: work already started, then what waits for testing or
   review, and last what nobody has started yet. */
const MINE_ORDER = ['inProgress', 'testing', 'inReview', 'todo']

const OPEN_STATUSES = TICKET_STATUS_OPTIONS.filter((option) => isOpenStatus(option.value))

/* For a link that counts open tickets: the Tickets page's status filter, "todo,inProgress,…". */
export const OPEN_STATUS_FILTER = OPEN_STATUSES.map((status) => status.value).join(',')

function rankInMine(status) {
  const rank = MINE_ORDER.indexOf(status.value)
  return rank === -1 ? MINE_ORDER.length : rank
}

/* My open tickets of these, one group per status that has any: [{ status, tickets }]. */
export function groupMine(tickets, myId) {
  const mine = tickets.filter((ticket) => ticket.assigneeId === myId && isOpenStatus(ticket.status))

  return [...OPEN_STATUSES]
    .sort((a, b) => rankInMine(a) - rankInMine(b))
    .map((status) => ({ status, tickets: mine.filter((ticket) => ticket.status === status.value) }))
    .filter((group) => group.tickets.length > 0)
}

/* How many tickets are in each status, in flow order: [{ status, count }]. Cancelled ones are
   left out, as summarizeTickets does: they are neither done nor pending. */
export function statusCounts(tickets) {
  return TICKET_STATUS_OPTIONS.filter((status) => status.value !== TICKET_CANCELLED)
    .map((status) => ({ status, count: tickets.filter((ticket) => ticket.status === status.value).length }))
    .filter((entry) => entry.count > 0)
}

/* Open tickets nobody is working on. */
export function unassignedCount(tickets) {
  return tickets.filter((ticket) => ticket.assigneeId === null && isOpenStatus(ticket.status)).length
}

/* The Tickets page with these filters: ticketsHref('R2T', { sprint: 4, assignee: 'none' }).
   Each number on Inicio links to the list that explains it. */
export function ticketsHref(projectKey, filters) {
  const query = new URLSearchParams(Object.entries(filters).map(([key, value]) => [key, String(value)]))
  return `${projectPath(projectKey, 'tickets')}?${query}`
}
