import { Check, Sparkles, TriangleAlert } from 'lucide-react'

import { Banner } from '@/components/ui/Banner/Banner'
import { Button } from '@/components/ui/Button/Button'

/**
 * The AI's note at the top of a sheet (INT-1). `ai` is what useAi returns:
 *
 *     pending  "La IA está pensando…", with Cancelar
 *     done     what was added, with Deshacer when the sheet passes `onUndo`
 *     empty    the AI had nothing new to propose
 *     error    why it failed (not available); the sheet keeps working by hand
 *
 * Nothing at all while idle. The wrapper is a live region, so a screen reader also hears it, and
 * `empty:hidden` keeps it from taking a gap in the column while there is nothing inside.
 */
export function AiNotice({ ai, onUndo }) {
  return (
    <div role="status" aria-live="polite" className="empty:hidden">
      {ai.status === 'pending' && (
        <Banner
          tone="info"
          icon={Sparkles}
          title="La IA está pensando…"
          action={
            <Button variant="ghost" size="sm" onClick={ai.cancel}>
              Cancelar
            </Button>
          }
        >
          Puede tardar hasta medio minuto.
        </Banner>
      )}

      {ai.status === 'done' && (
        <Banner
          tone="info"
          icon={Check}
          title={ai.message}
          action={
            onUndo && (
              <Button variant="ghost" size="sm" onClick={onUndo}>
                Deshacer
              </Button>
            )
          }
        >
          Revisalo antes de guardar.
        </Banner>
      )}

      {ai.status === 'empty' && (
        <Banner tone="neutral" icon={Sparkles} title="La IA no tuvo nada nuevo para proponer." />
      )}

      {ai.status === 'error' && (
        <Banner tone="warning" icon={TriangleAlert} title={ai.message}>
          Podés seguir a mano.
        </Banner>
      )}
    </div>
  )
}
