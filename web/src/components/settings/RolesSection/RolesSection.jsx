import { useState } from 'react'
import { AnimatePresence } from 'motion/react'
import { Pencil, Plus, Trash2 } from 'lucide-react'

import { Badge } from '@/components/ui/Badge/Badge'
import { Button } from '@/components/ui/Button/Button'
import { IconButton } from '@/components/ui/IconButton/IconButton'
import { LoadState } from '@/components/ui/LoadState/LoadState'
import { toast } from '@/components/ui/Toast/toast'
import { Tooltip } from '@/components/ui/Tooltip/Tooltip'
import { loadStateOf } from '@/lib/queries/loadState'
import { useCreateRole, useDeleteRole, useRoles, useUpdateRole } from '@/lib/queries/roles'
import { isManager, isOnlyManagerRole, LAST_MANAGER_REASON, roleOption } from '@/lib/roles'
import { SECTION, SECTION_INTRO, SECTION_TITLE } from '../Settings.styles'
import { DeleteRoleModal } from './DeleteRoleModal'
import { RoleModal } from './RoleModal'
import { COUNTS, DESCRIPTION, HEADER, LIST, ROW, ROW_ACTIONS } from './RolesSection.styles'

function countsText(role) {
  const members = role.memberCount === 1 ? '1 integrante' : `${role.memberCount} integrantes`
  if (role.permissions.length === 0) return `${members} · Solo lectura`
  return `${members} · ${role.permissions.length === 1 ? '1 permiso' : `${role.permissions.length} permisos`}`
}

/* The roles that can take the members of `role`. If only this one manages the project, they have to
   go to another one that manages too. */
function replacementsFor(role, roles) {
  const others = roles.filter((other) => other.id !== role.id)
  return isOnlyManagerRole(role, roles) ? others.filter(isManager) : others
}

/**
 * The project's roles: who has each one and what it may do. They belong to this project only — each
 * one is born with the same six and changes them freely. With roles.manage you create, edit and
 * delete them; without it (or in an archived project) the same list shows read only.
 */
export function RolesSection({ projectId, myRoleId, canEdit }) {
  const rolesQuery = useRoles(projectId)
  const createRole = useCreateRole(projectId)
  const updateRole = useUpdateRole(projectId)
  const deleteRole = useDeleteRole(projectId)
  const [editing, setEditing] = useState(null) // a role, 'new' or null
  const [deleting, setDeleting] = useState(null)

  const roles = rolesQuery.data ?? []
  const loadState = loadStateOf(rolesQuery)

  async function handleSubmit(values) {
    if (editing === 'new') {
      await createRole.mutateAsync(values)
      toast.success(`Rol ${values.name.trim()} creado`)
    } else {
      await updateRole.mutateAsync({ roleId: editing.id, values })
      toast.success(`Rol ${values.name.trim()} guardado`)
    }
  }

  async function handleDelete(replacementId) {
    await deleteRole.mutateAsync({ roleId: deleting.id, replacementId })
    toast.success(`Rol ${deleting.name} borrado`)
  }

  return (
    <section className={SECTION} aria-labelledby="settings-roles">
      <div className={HEADER}>
        <div>
          <h2 id="settings-roles" className={SECTION_TITLE}>
            Roles
          </h2>
          <p className={SECTION_INTRO}>
            Qué puede hacer cada integrante. Son solo de este proyecto: cambiarlos no afecta a los demás.
          </p>
        </div>
        {canEdit && loadState === 'ready' && (
          <Button size="sm" onClick={() => setEditing('new')} className="shrink-0">
            <Plus className="size-4" aria-hidden="true" />
            Nuevo rol
          </Button>
        )}
      </div>

      <LoadState
        state={loadState}
        loadingText="Cargando los roles…"
        errorText="No se pudieron cargar los roles."
        onRetry={rolesQuery.refetch}
        className="mt-4"
      />

      {loadState === 'ready' && (
        <ul className={LIST}>
          {roles.map((role) => (
            <li key={role.id} className={ROW}>
              <div className="min-w-0 flex-1">
                <Badge tone={roleOption(role).tone} className="max-w-full">
                  <span className="truncate">{role.name}</span>
                </Badge>
                {role.description && <p className={DESCRIPTION}>{role.description}</p>}
                <p className={COUNTS}>{countsText(role)}</p>
              </div>
              {canEdit && (
                <div className={ROW_ACTIONS}>
                  <IconButton label={`Editar ${role.name}`} title="Editar" onClick={() => setEditing(role)}>
                    <Pencil className="size-4" aria-hidden="true" />
                  </IconButton>
                  <DeleteButton
                    role={role}
                    isBlocked={role.memberCount > 0 && replacementsFor(role, roles).length === 0}
                    onClick={() => setDeleting(role)}
                  />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <AnimatePresence>
        {editing && (
          <RoleModal
            key="edit"
            role={editing === 'new' ? null : editing}
            roles={roles}
            isMine={editing !== 'new' && editing.id === myRoleId}
            onClose={() => setEditing(null)}
            onSubmit={handleSubmit}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deleting && (
          <DeleteRoleModal
            key="delete"
            role={deleting}
            replacements={replacementsFor(deleting, roles)}
            isMine={deleting.id === myRoleId}
            onClose={() => setDeleting(null)}
            onConfirm={handleDelete}
          />
        )}
      </AnimatePresence>
    </section>
  )
}

/* Blocked when its people have no other role to go to that keeps the project managed. */
function DeleteButton({ role, isBlocked, onClick }) {
  const button = (
    <IconButton label={`Borrar ${role.name}`} title="Borrar" variant="danger" disabled={isBlocked} onClick={onClick}>
      <Trash2 className="size-4" aria-hidden="true" />
    </IconButton>
  )

  if (!isBlocked) return button
  return (
    <Tooltip label={LAST_MANAGER_REASON} wrapsDisabled align="end">
      {button}
    </Tooltip>
  )
}
