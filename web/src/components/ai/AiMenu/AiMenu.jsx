import { useState } from 'react'
import { Lock, Sparkles } from 'lucide-react'

import { Button } from '@/components/ui/Button/Button'
import { cn } from '@/lib/cn'
import { ITEM, MENU, REASON } from './AiMenu.styles'

/**
 * The "IA" button of a sheet's header, and its menu (INT-1). Each sheet passes what the AI can do
 * there:
 *
 *     <AiMenu
 *       disabled={ai.pending}
 *       actions={[
 *         { label: 'Sugerir criterios de aceptación', onSelect: handleSuggestCriteria },
 *         { label: 'Completar campos vacíos', reason: 'Escribí un título primero.', onSelect: handleFill },
 *       ]}
 *     />
 *
 * An action with a `reason` can't be used right now: it stays in the menu, with a lock and the
 * reason under it. The menu closes like BoardCardMenu's: clicking outside, or Escape (which
 * stops there and does not close the sheet too).
 */
export function AiMenu({ actions, disabled = false }) {
  const [open, setOpen] = useState(false)

  function handleBlur(e) {
    if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
  }

  function handleKeyDown(e) {
    if (e.key === 'Escape' && open) {
      e.stopPropagation()
      setOpen(false)
    }
  }

  function handleSelect(action) {
    setOpen(false)
    action.onSelect()
  }

  return (
    <div className="relative" onBlur={handleBlur} onKeyDown={handleKeyDown}>
      <Button variant="ghost" size="sm" disabled={disabled} onClick={() => setOpen(!open)} className="text-blue-text">
        <Sparkles className="size-4" aria-hidden="true" />
        IA
      </Button>

      {open && (
        // The click must not move the focus first, or handleBlur closes the menu before it lands.
        <div onMouseDown={(e) => e.preventDefault()} className={MENU}>
          {actions.map((action) => (
            <div key={action.label}>
              <button
                type="button"
                disabled={Boolean(action.reason)}
                onClick={() => handleSelect(action)}
                className={cn(ITEM, action.reason ? 'text-label-secondary' : 'text-label')}
              >
                {action.reason ? (
                  <Lock className="size-4 shrink-0" aria-hidden="true" />
                ) : (
                  <Sparkles className="size-4 shrink-0 text-blue" aria-hidden="true" />
                )}
                {action.label}
              </button>
              {action.reason && <p className={REASON}>{action.reason}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
