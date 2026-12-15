import { useState } from 'react'

import { initialValues } from '@/components/tickets/CreateTicketModal/CreateTicketModal.data'
import { Button } from '@/components/ui/Button/Button'
import { Checkbox } from '@/components/ui/Checkbox/Checkbox'
import { SIDE_LABEL } from '@/components/ui/SheetField/SheetField.styles'
import { errorMessage } from '@/lib/errors'
import { useCreateTicket } from '@/lib/queries/tickets'

/**
 * The tickets the AI proposed (INT-1), to choose from before creating them. Every title has a
 * checkbox, all ticked to start with. "Crear" creates the ticked ones one after the other, with
 * the same request as the create sheet. Nothing is created before that.
 *
 *     <AiProposals
 *       projectId={projectId}
 *       titles={['Armar el endpoint', 'Agregar el botón']}
 *       base={{ type: 'task', parentId: story.id, epicId: story.epicId, sprintId: story.sprintId }}
 *       onCreated={(count) => …}
 *       onDiscard={() => setProposals([])}
 *     />
 *
 * `base` is what every new ticket gets besides its title (see initialValues). If one fails
 * halfway, the ones already created are unticked, so pressing Crear again doesn't repeat them.
 */
export function AiProposals({ projectId, titles, base, onCreated, onDiscard }) {
  const [checked, setChecked] = useState(() => titles.map(() => true))
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState('')
  const createTicket = useCreateTicket(projectId)

  const count = checked.filter(Boolean).length
  const isTask = base.type === 'task'
  let word = count === 1 ? 'historia' : 'historias'
  if (isTask) word = count === 1 ? 'tarea' : 'tareas'

  function toggle(index, value) {
    setChecked(checked.map((current, i) => (i === index ? value : current)))
  }

  async function handleCreate() {
    setCreating(true)
    setError('')

    let created = 0
    let stillChecked = checked
    try {
      for (let i = 0; i < titles.length; i++) {
        if (!stillChecked[i]) continue

        await createTicket.mutateAsync({ ...initialValues(base), title: titles[i] })
        created += 1
        stillChecked = stillChecked.map((current, j) => (j === i ? false : current))
        setChecked(stillChecked)
      }
      onCreated(created)
    } catch (err) {
      setError(errorMessage(err))
    }
    setCreating(false)
  }

  return (
    <section className="flex flex-col gap-3 rounded-control p-3 ring-[0.5px] ring-separator">
      <p className={SIDE_LABEL}>{isTask ? 'Tareas propuestas por la IA' : 'Historias propuestas por la IA'}</p>

      <ul className="flex flex-col gap-2.5">
        {titles.map((title, i) => (
          <li key={title}>
            <Checkbox
              id={`ai-proposal-${i}`}
              checked={checked[i]}
              label={title}
              disabled={creating}
              onChange={(value) => toggle(i, value)}
            />
          </li>
        ))}
      </ul>

      {error && (
        <p role="alert" className="text-footnote text-red-text">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2">
        <Button variant="ghost" size="sm" onClick={onDiscard} disabled={creating}>
          Descartar
        </Button>
        <Button size="sm" onClick={handleCreate} disabled={creating || count === 0}>
          {creating ? 'Creando…' : `Crear ${count} ${word}`}
        </Button>
      </div>
    </section>
  )
}
