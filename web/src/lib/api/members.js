import { del, get, post, put } from './client'

/* The team of a project: [{ userId, name, email, role: { id, name, color }, assignedTickets,
   ownedEpics }]. The two counts are this project's only — what removing someone would leave
   unassigned. */
export function getMembers(projectId) {
  return get(`/api/projects/${projectId}/members`)
}

/* The person has to be registered already. */
export function addMember(projectId, { email, roleId }) {
  return post(`/api/projects/${projectId}/members`, { email: email.trim(), roleId: Number(roleId) })
}

export function changeMemberRole(projectId, userId, roleId) {
  return put(`/api/projects/${projectId}/members/${userId}`, { roleId: Number(roleId) })
}

export function removeMember(projectId, userId) {
  return del(`/api/projects/${projectId}/members/${userId}`)
}

/* Leaving the project yourself: anyone may, except the last one who manages it (400). */
export function leaveProject(projectId) {
  return del(`/api/projects/${projectId}/members/me`)
}
