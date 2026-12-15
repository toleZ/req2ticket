import { useEffect, useState } from 'react'

import { suggestFields, suggestList } from '@/lib/api/ai'
import { errorMessage } from '@/lib/errors'

/**
 * One AI request at a time for a sheet, and what AiNotice shows about it.
 *
 *     const ai = useAi(projectId)
 *
 *     const result = await ai.askList({ kind: 'checklist', title, description, existing })
 *     if (!result) return                        // failed (AiNotice says why) or cancelled
 *     ai.finish('Se sumaron 3 sugerencias.')     // or ai.showEmpty() when nothing came back
 *
 * askList and askFields are the two requests of lib/api/ai.js. `status` is one of: 'idle',
 * 'pending' (waiting, with Cancelar), 'done', 'empty' and 'error'. `ai.cancel()` stops the
 * request, and `ai.clear()` hides the note (the sheets call it when the user edits something,
 * so Deshacer never undoes their own typing).
 */
export function useAi(projectId) {
  const [status, setStatus] = useState('idle')
  const [message, setMessage] = useState('')
  const [controller, setController] = useState(null)

  /* Closing the sheet while waiting stops the request too: this cleanup runs when the sheet
     unmounts. It also runs each time `controller` changes, but by then that request is over, and
     aborting a finished request does nothing. */
  useEffect(() => () => controller?.abort(), [controller])

  /* `send(signal)` is one of the two requests. Answers its result, or null when it failed or was
     cancelled. */
  async function ask(send) {
    const nextController = new AbortController()
    setController(nextController)
    setStatus('pending')

    try {
      const result = await send(nextController.signal)
      setStatus('idle')
      return result
    } catch (err) {
      // Cancelar is not an error: the note just goes away.
      if (err.name === 'AbortError') {
        setStatus('idle')
      } else {
        setStatus('error')
        setMessage(errorMessage(err))
      }
      return null
    } finally {
      setController(null)
    }
  }

  function askList(request) {
    return ask((signal) => suggestList(projectId, request, signal))
  }

  function askFields(request) {
    return ask((signal) => suggestFields(projectId, request, signal))
  }

  function finish(text) {
    setStatus('done')
    setMessage(text)
  }

  function showEmpty() {
    setStatus('empty')
  }

  function cancel() {
    controller?.abort()
  }

  function clear() {
    if (status !== 'pending') setStatus('idle')
  }

  return { status, message, pending: status === 'pending', askList, askFields, finish, showEmpty, cancel, clear }
}
