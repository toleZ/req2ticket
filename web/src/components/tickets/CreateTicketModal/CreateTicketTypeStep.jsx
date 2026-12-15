import { useState } from 'react'
import { X } from 'lucide-react'

import { AiMenu } from '@/components/ai/AiMenu/AiMenu'
import { AiNotice } from '@/components/ai/AiNotice/AiNotice'
import { AiProposals } from '@/components/ai/AiProposals/AiProposals'
import { Button } from '@/components/ui/Button/Button'
import { HEADER } from '@/components/ui/DetailHeader/DetailHeader.styles'
import { IconButton } from '@/components/ui/IconButton/IconButton'
import { SHEET_TEXTAREA, SIDE_LABEL } from '@/components/ui/SheetField/SheetField.styles'
import { toast } from '@/components/ui/Toast/toast'
import { useAi } from '@/hooks/useAi'
import { TYPE_CARDS } from './CreateTicketModal.data'
import { TYPE_CARD, TYPE_CARD_ICON, TYPE_GRID, TYPE_HEADING } from './CreateTicketModal.styles'

/* The create sheet's first step: what kind of ticket. Each card says in one line what the type
   is for. `onChoose(type)` moves on to the form.

   The "IA" button offers another way in (INT-1): paste a requirement, the AI splits it into
   stories, and the ones you tick are created in the backlog. Then the sheet closes. */
export function CreateTicketTypeStep({ projectId, onChoose, onClose }) {
  const [fromRequirement, setFromRequirement] = useState(false)
  const [requirement, setRequirement] = useState('')
  const [proposals, setProposals] = useState([])
  const ai = useAi(projectId)

  function handleRequirementChange(value) {
    setRequirement(value)
    ai.clear()
  }

  async function handlePropose() {
    const result = await ai.askList({ kind: 'storiesFromRequirement', description: requirement.trim() })
    if (!result) return
    if (result.items.length === 0) {
      ai.showEmpty()
      return
    }
    setProposals(result.items)
  }

  function handleCreated(count) {
    toast.success(count === 1 ? 'Se creó 1 historia en el backlog' : `Se crearon ${count} historias en el backlog`)
    onClose()
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className={HEADER}>
        <h2 className={TYPE_HEADING}>{fromRequirement ? 'Historias desde un requerimiento' : '¿Qué querés crear?'}</h2>
        {fromRequirement ? (
          <Button variant="ghost" size="sm" onClick={() => setFromRequirement(false)} disabled={ai.pending}>
            Volver
          </Button>
        ) : (
          <AiMenu
            actions={[{ label: 'Proponer historias desde un requerimiento', onSelect: () => setFromRequirement(true) }]}
          />
        )}
        <IconButton label="Cerrar" onClick={onClose}>
          <X className="size-4.5" aria-hidden="true" />
        </IconButton>
      </div>

      {fromRequirement ? (
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-5">
          <AiNotice ai={ai} />

          <div>
            <label htmlFor="ai-requirement" className={SIDE_LABEL}>
              Requerimiento
            </label>
            <textarea
              id="ai-requirement"
              rows={6}
              maxLength={2000}
              value={requirement}
              disabled={ai.pending}
              onChange={(e) => handleRequirementChange(e.target.value)}
              placeholder="Pegá lo que pidió el cliente. La IA lo divide en historias y vos elegís cuáles crear."
              className={SHEET_TEXTAREA}
            />
          </div>

          {proposals.length > 0 ? (
            <AiProposals
              key={proposals.join('|')}
              projectId={projectId}
              titles={proposals}
              base={{ type: 'userStory' }}
              onCreated={handleCreated}
              onDiscard={() => setProposals([])}
            />
          ) : (
            <div className="flex justify-end">
              <Button onClick={handlePropose} disabled={ai.pending || requirement.trim().length < 10}>
                Proponer historias
              </Button>
            </div>
          )}
        </div>
      ) : (
        <>
          <div className={TYPE_GRID}>
            {TYPE_CARDS.map((card) => {
              const Icon = card.icon
              return (
                <button key={card.value} type="button" onClick={() => onChoose(card.value)} className={TYPE_CARD}>
                  <span className={TYPE_CARD_ICON}>
                    <Icon className="size-4.5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-headline text-label">{card.label}</span>
                    <span className="mt-0.5 block text-footnote text-label-secondary">{card.text}</span>
                  </span>
                </button>
              )
            })}
          </div>

          <p className="px-5 pb-5 text-footnote text-label-secondary">El tipo no se puede cambiar después.</p>
        </>
      )}
    </div>
  )
}
