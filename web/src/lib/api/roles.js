import { del, get, post, put } from './client'

/* The roles of a project: [{ id, name, description, color, permissions: ['tickets.write', …],
   memberCount }], most permissions first. */
export function getRoles(projectId) {
  return get(`/api/projects/${projectId}/roles`)
}

function toPayload({ name, description, color, permissions }) {
  return { name: name.trim(), description: description?.trim() || null, color, permissions }
}

export function createRole(projectId, values) {
  return post(`/api/projects/${projectId}/roles`, toPayload(values))
}

/* Replaces the role whole: `permissions` is the complete list. */
export function updateRole(projectId, roleId, values) {
  return put(`/api/projects/${projectId}/roles/${roleId}`, toPayload(values))
}

/* `replacementId` is the role its members move to. Only a role nobody has can go without it. */
export function deleteRole(projectId, roleId, replacementId) {
  const query = replacementId ? `?replacementId=${replacementId}` : ''
  return del(`/api/projects/${projectId}/roles/${roleId}${query}`)
}
