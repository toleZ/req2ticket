import { useEffect, useState } from 'react'
import { Check, Copy, Trash2, X } from 'lucide-react'
import { CODE_BUTTON, HEADER } from './DetailHeader.styles'

import { IconButton } from '@/components/ui/IconButton/IconButton'

/**
 * The bar across the top of a detail sheet: a leading mark, the copyable code, the status
 * badge, then the delete and close buttons pushed to the right.
 *
 * It owns the clipboard behaviour, which is why this is a component and not a class constant.
 * Both detail modals had the same `copied` state, the same 1.5s timer and the same async
 * handler, character for character.
 *
 * `leading` is a node because the two callers put different things there: the ticket shows its
 * type icon, the epic its accent dot.
 *
 * `code` is optional: a sprint has none, so its sheet shows just the badge.
 *
 * Note `disabled` reaches the delete button only. The close button is never disabled — while a
 * save is in flight you must still be able to give up on the sheet.
 *
 * Without `onDelete` there is no delete button (no permission: the action does not appear).
 * `onCopied(code)` is optional, for a toast after copying.
 *
 * `actions` goes between the delete button and Cerrar, always right next to Cerrar: the sheets
 * put the AI's button there (AiMenu).
 */
export function DetailHeader({
  leading,
  code,
  badge,
  deleteLabel,
  actions,
  onDelete,
  onClose,
  onCopied,
  disabled = false,
}) {
  const [copied, setCopied] = useState(false)

  /* The "copied" tick switches itself off. The timer is cleared in the cleanup: without that,
     closing the sheet before it finishes would leave a setTimeout pointing at a component that
     is no longer there. */
  useEffect(() => {
    if (!copied) return

    const timer = setTimeout(() => setCopied(false), 1500)
    return () => clearTimeout(timer)
  }, [copied])

  async function handleCopyCode() {
    /* navigator.clipboard does not exist outside HTTPS or localhost, and the browser can deny
       permission. There is no plan B: if it fails, the tick simply does not appear. */
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      onCopied?.(code)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className={HEADER}>
      {leading}

      {code && (
        <button
          type="button"
          onClick={handleCopyCode}
          aria-label={copied ? 'Código copiado' : `Copiar ${code}`}
          className={CODE_BUTTON}
        >
          {code}
          {copied ? (
            <Check className="size-3.5 animate-tick-in text-green" aria-hidden="true" />
          ) : (
            <Copy className="size-3.5" aria-hidden="true" />
          )}
        </button>
      )}

      {badge}

      <span className="flex-1" />

      {/* Without onDelete there is no delete button: you may not delete it (AUTH-1 hides the
          actions you cannot take), or it cannot be deleted at all (a started sprint). */}
      {onDelete && (
        <IconButton label={deleteLabel} variant="danger" disabled={disabled} onClick={onDelete}>
          <Trash2 className="size-4" aria-hidden="true" />
        </IconButton>
      )}

      {actions}

      <IconButton label="Cerrar" onClick={onClose}>
        <X className="size-4.5" aria-hidden="true" />
      </IconButton>
    </div>
  )
}
