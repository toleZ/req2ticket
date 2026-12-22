import { useState } from 'react'

import { RolePicker } from '@/components/team/RolePicker/RolePicker'
import { Banner } from '@/components/ui/Banner/Banner'
import { ConfirmModal } from '@/components/ui/ConfirmModal/ConfirmModal'
import { isManager } from '@/lib/roles'

/**
 * Deleting a role. If someone has it, it asks which role they move to first: nobody is left in the
 * project without one. `replacements` are the roles offered (when this is the only one that manages
 * the project, just the others that can too). `isMine` warns when the chosen one would take the
 * management of the project from yourself. Mount it only while it is open.
 *
 *   onConfirm(replacementId)   the chosen role's id, or null when nobody had this one
 */
export function DeleteRoleModal({ role, replacements, isMine, onClose, onConfirm }) {
  const [replacementId, setReplacementId] = useState('')
  const hasMembers = role.memberCount > 0
  const replacement = replacements.find((other) => String(other.id) === replacementId)
  const losesManagement = isMine && isManager(role) && Boolean(replacement) && !isManager(replacement)

  return (
    <ConfirmModal
      isOpen
      title={`Borrar el rol ${role.name}`}
      confirmLabel="Borrar rol"
      pendingLabel="Borrando…"
      confirmDisabled={hasMembers && !replacementId}
      onClose={onClose}
      onConfirm={() => onConfirm(hasMembers ? replacementId : null)}
    >
      {hasMembers ? (
        <>
          <p>
            {role.memberCount === 1
              ? '1 integrante tiene este rol. Sigue en el proyecto, con el que elijas acá.'
              : `${role.memberCount} integrantes tienen este rol. Siguen en el proyecto, con el que elijas acá.`}
          </p>
          <RolePicker roles={replacements} value={replacementId} onChange={setReplacementId} />
          {losesManagement && (
            <Banner tone="warning" title="Es tu propio rol">
              Como {replacement.name} no vas a poder gestionar a la vez el equipo y los roles. Para recuperarlo, te lo
              tiene que devolver alguien que sí pueda.
            </Banner>
          )}
        </>
      ) : (
        <p>Nadie tiene este rol en el proyecto.</p>
      )}
      <p>
        <strong className="font-semibold text-label">No se puede deshacer.</strong>
      </p>
    </ConfirmModal>
  )
}
