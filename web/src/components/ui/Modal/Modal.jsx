import { AnimatePresence, motion, useIsPresent } from 'motion/react'
import { X } from 'lucide-react'

import { IconButton } from '@/components/ui/IconButton/IconButton'
import { useEscapeKey } from '@/hooks/useEscapeKey'
import { EASE_IOS, exitQuick, springSoft } from '@/lib/motion'
import { PANEL_BASE, SCRIM, SIZE_CLASSES } from './Modal.styles'
/**
 * The modal sheet: scrim, panel and the enter/exit animation. Escape or a click on the scrim
 * calls `onClose`.
 *
 * Two sizes. `md` (the usual one) draws its own title bar from `title` and leaves the content
 * to `children`. `lg` draws nothing: whoever uses it paints its own header, body and footer.
 */
export function Modal({ isOpen, onClose, title, size = 'md', children }) {
  useEscapeKey(isOpen, onClose)

  /* False once the page's <AnimatePresence> is taking this sheet away. From then on the sheet is
     no longer "open" for the inner one either: if the page re-rendered during the exit while it
     still was, motion would keep the leaving copy and add a present one, both with the same key,
     and React warns "Encountered two children with the same key". */
  const isPresent = useIsPresent()

  return (
    /* `propagate`: a detail sheet is unmounted by its page (see the pages' <AnimatePresence>),
       and this passes that exit down so the sheet closes the way it opened. */
    <AnimatePresence propagate>
      {isOpen && isPresent && (
        <>
          <motion.div
            className={SCRIM}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: exitQuick }}
            transition={{ duration: 0.25, ease: EASE_IOS }}
            onClick={onClose}
          />
          <motion.div
            className={`${PANEL_BASE} ${SIZE_CLASSES[size]}`}
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 6, transition: exitQuick }}
            transition={springSoft}
          >
            {title && (
              <div className="mb-4 flex items-center justify-between gap-2">
                <h2 className="text-title3 text-label">
                  {title}
                </h2>
                <IconButton label="Cerrar" onClick={onClose}>
                  <X className="size-4.5" aria-hidden="true" />
                </IconButton>
              </div>
            )}
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
