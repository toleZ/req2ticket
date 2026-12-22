import { useState } from 'react'

import { AccentColorPicker } from '@/components/epics/AccentColorPicker/AccentColorPicker'
import { Banner } from '@/components/ui/Banner/Banner'
import { Button } from '@/components/ui/Button/Button'
import { Checkbox } from '@/components/ui/Checkbox/Checkbox'
import { LABEL } from '@/components/ui/Field/Field.styles'
import { TextAreaField } from '@/components/ui/Field/TextAreaField'
import { TextField } from '@/components/ui/Field/TextField'
import { FormError } from '@/components/ui/FormError/FormError'
import { Modal } from '@/components/ui/Modal/Modal'
import { errorMessage } from '@/lib/errors'
import { PERMISSION_LABELS } from '@/lib/options'
import { PERMISSIONS } from '@/lib/permissions'
import { isOnlyManagerRole, LAST_MANAGER_REASON } from '@/lib/roles'
import { validateRoleForm } from '@/lib/validate'
import { FOOTER, FORM, PERMISSIONS_LIST } from './RolesSection.styles'

/* The two permissions a project cannot be left without. */
const MANAGER_PERMISSIONS = [PERMISSIONS.MEMBERS_MANAGE, PERMISSIONS.ROLES_MANAGE]

const NEW_ROLE = { name: '', description: '', color: 'blue', permissions: [] }

/**
 * Creating or editing a role: its name, summary, colour and what it may do. `role` is the one being
 * edited, or null to create one. Mount it only while it is open, so every opening starts from the
 * role as it is.
 *
 * When everyone who manages the project has this role, the two permissions that make it so are
 * locked, with the reason. `isMine` warns before you take the management of the roles from yourself.
 *
 *   onSubmit(values)   returns the request's promise; the sheet closes once it resolves
 */
export function RoleModal({ role, roles, isMine, onClose, onSubmit }) {
  const [values, setValues] = useState(
    role ? { ...role, description: role.description ?? '' } : NEW_ROLE,
  )
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const takenNames = roles.filter((other) => other.id !== role?.id).map((other) => other.name.toLowerCase())
  const isManagementLocked = Boolean(role) && isOnlyManagerRole(role, roles)
  const losesRoles =
    isMine &&
    role.permissions.includes(PERMISSIONS.ROLES_MANAGE) &&
    !values.permissions.includes(PERMISSIONS.ROLES_MANAGE)

  function setField(name, value) {
    const nextValues = { ...values, [name]: value }
    setValues(nextValues)
    if (errors[name]) setErrors({ ...errors, [name]: validateRoleForm(nextValues, takenNames)[name] })
  }

  function togglePermission(permission, on) {
    setField(
      'permissions',
      on ? [...values.permissions, permission] : values.permissions.filter((item) => item !== permission),
    )
  }

  function handleClose() {
    if (!submitting) onClose()
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const found = validateRoleForm(values, takenNames)
    setErrors(found)
    if (Object.keys(found).length > 0) {
      document.getElementById('role-name')?.focus()
      return
    }

    setFormError('')
    setSubmitting(true)
    try {
      await onSubmit(values)
      onClose()
    } catch (err) {
      setFormError(errorMessage(err))
      setSubmitting(false)
    }
  }

  function noteOf(permission) {
    if (isManagementLocked && MANAGER_PERMISSIONS.includes(permission)) return LAST_MANAGER_REASON
    if (permission === PERMISSIONS.ROLES_MANAGE) return 'Quien tenga este permiso puede darse cualquier otro.'
    return undefined
  }

  return (
    <Modal isOpen onClose={handleClose} title={role ? `Editar ${role.name}` : 'Nuevo rol'}>
      <form onSubmit={handleSubmit} className={FORM} noValidate>
        <TextField
          id="role-name"
          name="name"
          label="Nombre"
          placeholder="Líder técnico"
          autoComplete="off"
          value={values.name}
          disabled={submitting}
          error={errors.name}
          onChange={(e) => setField('name', e.target.value)}
        />
        <TextAreaField
          id="role-description"
          name="description"
          label="Descripción"
          optional
          placeholder="Qué hace alguien con este rol"
          maxLength={200}
          value={values.description}
          disabled={submitting}
          error={errors.description}
          onChange={(e) => setField('description', e.target.value)}
        />
        <div>
          <p className={LABEL}>Color</p>
          <AccentColorPicker
            value={values.color}
            disabled={submitting}
            onChange={(color) => setField('color', color)}
          />
        </div>

        <fieldset>
          <legend className={LABEL}>Qué puede hacer</legend>
          <div className={PERMISSIONS_LIST}>
            {/* Not a permission: being in the project is enough. Shown so an empty role makes sense. */}
            <Checkbox id="role-perm-read" checked disabled label="Ver todo el proyecto" onChange={() => {}} />
            {Object.entries(PERMISSION_LABELS).map(([permission, label]) => (
              <Checkbox
                key={permission}
                id={`role-perm-${permission}`}
                checked={values.permissions.includes(permission)}
                label={label}
                description={noteOf(permission)}
                disabled={submitting || (isManagementLocked && MANAGER_PERMISSIONS.includes(permission))}
                onChange={(on) => togglePermission(permission, on)}
              />
            ))}
          </div>
        </fieldset>

        {losesRoles && (
          <Banner tone="warning" title="Es tu propio rol">
            Al guardar vas a dejar de poder gestionar los roles. Para recuperarlo, te lo tiene que devolver alguien que sí
            pueda.
          </Banner>
        )}
        {formError && <FormError>{formError}</FormError>}

        <div className={FOOTER}>
          <Button variant="neutral" onClick={handleClose} disabled={submitting}>
            Cancelar
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Guardando…' : role ? 'Guardar cambios' : 'Crear rol'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
