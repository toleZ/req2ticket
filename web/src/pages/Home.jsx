import { useState } from 'react'
import { AnimatePresence } from 'motion/react'

import { CreateEpicModal } from '@/components/epics/CreateEpicModal/CreateEpicModal'
import { EpicDetailModal } from '@/components/epics/EpicDetailModal/EpicDetailModal'
import { EpicProgressList } from '@/components/home/EpicProgressList/EpicProgressList'
import { OPEN_STATUS_FILTER, ticketsHref } from '@/components/home/home.helpers'
import { MyWork } from '@/components/home/MyWork/MyWork'
import { SprintOverview } from '@/components/home/SprintOverview/SprintOverview'
import { PageHeader } from '@/components/layout/PageHeader/PageHeader'
import { TicketDetailModal } from '@/components/tickets/TicketDetailModal/TicketDetailModal'
import { LoadState } from '@/components/ui/LoadState/LoadState'
import { toast } from '@/components/ui/Toast/toast'
import { useCurrentProject } from '@/hooks/useCurrentProject'
import { readSession } from '@/lib/auth'
import { withTicketNames } from '@/lib/backlogFilters'
import { SPRINT_ACTIVE } from '@/lib/options'
import { PERMISSIONS } from '@/lib/permissions'
import { useCreateEpic, useEpics } from '@/lib/queries/epics'
import { loadStateOf, retryAll } from '@/lib/queries/loadState'
import { useMembers } from '@/lib/queries/members'
import { useSprints } from '@/lib/queries/sprints'
import { useTickets } from '@/lib/queries/tickets'

const TWO_COLUMNS = 'mt-5 grid items-start gap-7 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]'
const ONE_COLUMN = 'mt-5 grid max-w-3xl gap-7'
const COLUMN = 'flex min-w-0 flex-col gap-7'

/* Inicio: what is pending in the open project — my tickets, the active sprint and the open
   epics. It reads the same four lists as every other page (the cache shares them), so it
   makes no request of its own.

   The layout is the same for everyone: Lo mío on the left, the sprint and the epics on the
   right. What changes comes from permissions, never from the name of a role (roles are each
   project's own and can be renamed or created):
   - without tickets.write there is no Lo mío: one column, with a note saying why.
   - sprints.manage or epics.manage add the line about unassigned tickets to the sprint.
   - each block's empty state offers its action only to whoever can take it. */
export function Home() {
  const { projectId, projectKey, project, can } = useCurrentProject()
  const ticketsQuery = useTickets(projectId)
  const sprintsQuery = useSprints(projectId)
  const epicsQuery = useEpics(projectId)
  const membersQuery = useMembers(projectId)
  const createEpic = useCreateEpic(projectId)
  const loadState = loadStateOf(ticketsQuery, sprintsQuery, epicsQuery, membersQuery)

  const sprints = sprintsQuery.data ?? []
  const epics = epicsQuery.data ?? []
  const members = membersQuery.data ?? []
  const tickets = withTicketNames(ticketsQuery.data ?? [], { epics, sprints, members })

  const canWork = can(PERMISSIONS.TICKETS_WRITE)
  const canManageEpics = can(PERMISSIONS.EPICS_MANAGE)
  const canPlan = can(PERMISSIONS.SPRINTS_MANAGE)
  // Whoever plans the sprint or its epics is told about open tickets nobody is working on.
  const showUnassigned = canPlan || canManageEpics

  const [detailTicketId, setDetailTicketId] = useState(null)
  const [detailEpicId, setDetailEpicId] = useState(null)
  const [isCreateEpicOpen, setIsCreateEpicOpen] = useState(false)

  const activeSprint = sprints.find((sprint) => sprint.status === SPRINT_ACTIVE) ?? null
  const sprintTickets = activeSprint ? tickets.filter((ticket) => ticket.sprintId === activeSprint.id) : []
  const openEpics = epics.filter((epic) => epic.status === 'open')
  const detailEpicExists = epics.some((epic) => epic.id === detailEpicId)

  // The modal awaits this: it closes only once the API created the epic.
  async function handleCreateEpic(values) {
    const created = await createEpic.mutateAsync(values)
    toast.success(`Épica ${created.code} creada`)
  }

  const myWork = canWork && (
    <MyWork
      key="mine"
      projectKey={projectKey}
      sprint={activeSprint}
      tickets={sprintTickets}
      myId={readSession()?.user?.id}
      onSelectTicket={(ticket) => setDetailTicketId(ticket.id)}
    />
  )

  const progress = [
    <SprintOverview
      key="sprint"
      projectKey={projectKey}
      sprint={activeSprint}
      tickets={sprintTickets}
      canPlan={canPlan}
      showUnassigned={showUnassigned}
      canAssign={canWork}
    />,
    <EpicProgressList
      key="epics"
      projectKey={projectKey}
      epics={openEpics}
      tickets={tickets}
      canCreate={canManageEpics}
      onSelectEpic={(epic) => setDetailEpicId(epic.id)}
      onCreate={() => setIsCreateEpicOpen(true)}
    />,
  ]

  function renderColumns() {
    if (!myWork) {
      return (
        <>
          <p className="mt-1 text-footnote text-label-secondary">
            Tu rol no tiene tickets para trabajar: acá ves el avance del proyecto.
          </p>
          <div className={ONE_COLUMN}>{progress}</div>
        </>
      )
    }

    return (
      <div className={TWO_COLUMNS}>
        <div className={COLUMN}>{myWork}</div>
        <div className={COLUMN}>{progress}</div>
      </div>
    )
  }

  return (
    <section>
      <PageHeader title="Inicio" meta={project?.name ?? null} />

      <LoadState
        state={loadState}
        loadingText="Cargando el proyecto…"
        errorText="No se pudo cargar el proyecto."
        onRetry={() => retryAll(ticketsQuery, sprintsQuery, epicsQuery, membersQuery)}
      />

      {loadState === 'ready' && renderColumns()}

      {canManageEpics && (
        <CreateEpicModal
          isOpen={isCreateEpicOpen}
          members={members}
          onClose={() => setIsCreateEpicOpen(false)}
          onCreate={handleCreateEpic}
        />
      )}

      {/* Each sheet mounts only while something is chosen, so every opening starts clean. */}
      <AnimatePresence>
        {detailTicketId && (
          <TicketDetailModal
            key={detailTicketId}
            projectId={projectId}
            ticketId={detailTicketId}
            canWrite={canWork}
            canDelete={can(PERMISSIONS.TICKETS_DELETE)}
            onClose={() => setDetailTicketId(null)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {detailEpicExists && (
          <EpicDetailModal
            key={detailEpicId}
            projectId={projectId}
            epicId={detailEpicId}
            tickets={tickets.filter((ticket) => ticket.epicId === detailEpicId)}
            members={members}
            canManage={canManageEpics}
            canWrite={canWork}
            openTicketsHref={ticketsHref(projectKey, { epic: detailEpicId, status: OPEN_STATUS_FILTER })}
            onClose={() => setDetailEpicId(null)}
          />
        )}
      </AnimatePresence>
    </section>
  )
}
