/* The message shown when we have nothing better to say. It lives here rather than in
   lib/api/client.js so that a component which only wants to display an error does not
   have to import from the module that talks to the network. */
export const FALLBACK_ERROR = 'Algo salió mal. Probá de nuevo.'

/* The API answers in English. Messages listed here are shown in Spanish; any other one is shown
   as it arrives. Each key has to match the API's text exactly (here, TicketService.cs). */
const TRANSLATIONS = {
  'The assignee needs a role that can work on tickets.':
    'No se le puede asignar el ticket: su rol en el proyecto no permite trabajar con tickets.',
  // AiService.cs and AiUnavailableException.cs.
  'The AI is not available.': 'La IA no está disponible. Probá de nuevo en unos minutos.',
  'Write something first: the AI needs a title or a description.':
    'Escribí algo primero: la IA necesita un título o una descripción.',
}

/* Everything the API layer throws is an Error, so `err.message` already carries the text
   the backend sent. The `instanceof` covers the odd case where something throws a
   different value (a string, an object) and keeps "undefined" off the screen. */
export function errorMessage(err) {
  if (!(err instanceof Error)) return FALLBACK_ERROR

  return TRANSLATIONS[err.message] ?? err.message
}
