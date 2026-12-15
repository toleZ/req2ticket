/* How the AI's answers (INT-1) land in a ticket form. The AI proposes and the user confirms:
   these only change the form, and nothing is saved until Crear or Guardar. */

import { MAX_CHECKLIST_ITEMS } from '@/lib/ticketTypes'

/* The free text fields the AI may fill on each type: the same ones the API accepts
   (AiPrompts.cs). Never a fix's root cause or solution. */
export const AI_TEXT_FIELDS = {
  userStory: ['description'],
  task: ['description'],
  bug: ['description', 'stepsToReproduce', 'expectedResult', 'actualResult'],
  fix: ['description'],
}

/* The description lives in the form's root; the type's own fields, in `typeFields`. */
function fieldValue(values, name) {
  return name === 'description' ? values.description : values.typeFields[name]
}

/* The fields that are still empty: the only ones the AI is asked to fill. */
export function emptyTextFields(values) {
  return AI_TEXT_FIELDS[values.type].filter((name) => !fieldValue(values, name)?.trim())
}

/* The form with the AI's texts in it. A field that is no longer empty is skipped: what the user
   wrote is never replaced. */
export function fillTextFields(values, fields) {
  const next = { ...values, typeFields: { ...values.typeFields } }

  Object.entries(fields).forEach(([name, text]) => {
    if (fieldValue(values, name)?.trim()) return

    if (name === 'description') next.description = text
    else next.typeFields[name] = text
  })

  return next
}

/* The AI's items at the end of a list, the same as if they had been typed, up to the list's
   limit of 30. */
export function addItems(items, texts) {
  const room = MAX_CHECKLIST_ITEMS - items.length
  return [...items, ...texts.slice(0, room).map((text) => ({ text, done: false }))]
}
