/* The roles of a project, as the API gives them (useRoles): { id, name, description, color,
   permissions, memberCount }, most permissions first. No screen asks for a role by its name — each
   project names its own — it asks what the role may do. What YOU may do is not decided here: that
   is can() (see hooks/useCurrentProject.js). */
import { ACCENT_COLORS, findOption } from '@/lib/options'
import { PERMISSIONS } from '@/lib/permissions'

/* A role in the shape the pickers, the filter and the badges take. It also takes the short role a
   member carries ({ id, name, color }). Without a colour it is grey. */
export function roleOption(role) {
  const color = findOption(ACCENT_COLORS, role.color)
  return {
    value: String(role.id),
    label: role.name,
    description: role.description,
    tone: color?.value ?? 'neutral',
    dotClass: color?.dotClass ?? 'bg-gray',
  }
}

/* The whole role of a member, with its permissions. */
export function roleOf(member, roles) {
  return roles.find((role) => role.id === member.role.id)
}

/* The same order as the roles, then by name: the order the Equipo list reads in. */
export function compareMembers(roles) {
  const rank = (member) => roles.findIndex((role) => role.id === member.role.id)
  return (a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name, 'es')
}

/* Whoever manages both the team and the roles. A project always keeps at least one, or nobody
   could ever change it again (RoleService.cs). */
export function isManager(role) {
  return Boolean(
    role?.permissions.includes(PERMISSIONS.MEMBERS_MANAGE) && role.permissions.includes(PERMISSIONS.ROLES_MANAGE),
  )
}

export function countManagers(members, roles) {
  return members.filter((member) => isManager(roleOf(member, roles))).length
}

/* Everyone who manages the project has this role: it cannot lose those permissions, and its members
   can only move to another role that manages too. */
export function isOnlyManagerRole(role, roles) {
  const isManaging = (item) => isManager(item) && item.memberCount > 0
  return isManaging(role) && !roles.some((other) => other.id !== role.id && isManaging(other))
}

/* Without roles.manage you only hand out, change or remove roles whose permissions you already
   have (MemberService.cs). */
export function canHandleRole(role, can) {
  return can(PERMISSIONS.ROLES_MANAGE) || Boolean(role?.permissions.every(can))
}

/* Why the last manager's controls are off: removing, changing role or leaving. */
export const LAST_MANAGER_REASON = 'Tiene que quedar alguien que gestione el equipo y los roles'

/* Why the controls of someone with a higher role than yours are off. */
export const HIGHER_ROLE_REASON = 'Ese rol tiene permisos que vos no tenés'
