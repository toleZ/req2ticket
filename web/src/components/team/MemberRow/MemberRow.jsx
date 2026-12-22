import { Trash2 } from 'lucide-react'

import { Avatar } from '@/components/ui/Avatar/Avatar'
import { Badge } from '@/components/ui/Badge/Badge'
import { IconButton } from '@/components/ui/IconButton/IconButton'
import { Select } from '@/components/ui/Select/Select'
import { toneOptions } from '@/components/ui/Select/Select.options'
import { Tooltip } from '@/components/ui/Tooltip/Tooltip'
import { roleOption } from '@/lib/roles'
import { ACTIONS, CELL, EMAIL, NAME, ROLE_CELL, ROW } from './MemberRow.styles'

/**
 * One person of the team. With `canManage` the role is an inline select and there is a remove
 * button; without it, the role is a badge and there are no actions at all (AUTH-1).
 *
 * `lockedReason`: why this person cannot be changed, or null. Their select and remove button stay
 * visible but disabled, with the reason in a tooltip — a business rule, not a permission.
 */
export function MemberRow({
  member,
  isMe,
  assignableRoles,
  lockedReason,
  canManage,
  isSaving,
  onChangeRole,
  onRemove,
}) {
  const role = roleOption(member.role)
  const badge = (
    <Badge tone={role.tone} className="max-w-full">
      <span className="truncate">{role.label}</span>
    </Badge>
  )

  // Someone with a higher role than you has one you cannot hand out: it is still what they have.
  const options = assignableRoles.map(roleOption)
  if (!options.some((option) => option.value === role.value)) options.unshift(role)

  const roleSelect = (
    <Select
      id={`member-role-${member.id}`}
      value={role.value}
      options={toneOptions(options)}
      disabled={Boolean(lockedReason) || isSaving}
      onChange={(next) => next !== role.value && onChangeRole(member, next)}
    />
  )

  const roleControl = !canManage ? (
    badge
  ) : lockedReason ? (
    <Tooltip label={lockedReason} wrapsDisabled>
      {roleSelect}
    </Tooltip>
  ) : (
    roleSelect
  )

  return (
    <tr className={ROW}>
      <td className={CELL}>
        <div className="flex min-w-0 items-center gap-3">
          <Avatar name={member.name} size="md" colorKey={member.id} />
          <div className="min-w-0">
            <p className="flex min-w-0 items-center gap-2">
              <span className={NAME}>{member.name}</span>
              {isMe && <Badge>Vos</Badge>}
            </p>
            <p className={EMAIL}>{member.email}</p>
            <div className="mt-1.5 sm:hidden">{roleControl}</div>
          </div>
        </div>
      </td>

      <td className={ROLE_CELL}>{roleControl}</td>

      {canManage && (
        <td className={CELL}>
          <div className={ACTIONS}>
            {lockedReason ? (
              <Tooltip label={lockedReason} wrapsDisabled align="end">
                <IconButton label={`Quitar a ${member.name} del proyecto`} variant="danger" disabled>
                  <Trash2 className="size-4" aria-hidden="true" />
                </IconButton>
              </Tooltip>
            ) : (
              <IconButton
                label={`Quitar a ${member.name} del proyecto`}
                title="Quitar del proyecto"
                variant="danger"
                disabled={isSaving}
                onClick={() => onRemove(member)}
              >
                <Trash2 className="size-4" aria-hidden="true" />
              </IconButton>
            )}
          </div>
        </td>
      )}
    </tr>
  )
}
