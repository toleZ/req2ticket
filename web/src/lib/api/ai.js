import { post } from './client'

/* The AI's two requests (INT-1). Neither saves anything: they answer suggestions, and the sheet
   decides what to do with them. `signal` comes from useAi, so "Cancelar" can stop them.

   suggestList: { kind, title, description, existing } → { items: ['…'] }
     kind: acceptanceCriteria · checklist · verificationSteps (items for a list)
           storiesFromRequirement · storiesFromEpic · tasksFromStory (titles of new tickets)

   suggestFields: { type, title, description, fields: ['description', …] } → { fields: { description: '…' } } */
export function suggestList(projectId, request, signal) {
  return post(`/api/projects/${projectId}/ai/list`, request, signal)
}

export function suggestFields(projectId, request, signal) {
  return post(`/api/projects/${projectId}/ai/fields`, request, signal)
}
