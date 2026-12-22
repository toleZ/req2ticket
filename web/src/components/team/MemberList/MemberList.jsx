import { MemberRow } from '@/components/team/MemberRow/MemberRow'
import { ACTIONS_COL, HEAD, HEAD_CELL, ROLE_COL, TABLE, WRAP } from './MemberList.styles'

/**
 * The team as a table: who, with which role, and — for whoever may manage it — the remove
 * button. A real <table>, so a screen reader can say "Rol" when it reaches a badge.
 *
 * `canManage` decides whether the actions column exists at all. `lockedReason(member)` is why
 * that person cannot be changed (they are the last one who manages the project, or their role is
 * higher than yours), or null. `assignableRoles` are the roles you may hand out.
 */
export function MemberList({
  members,
  meId,
  assignableRoles,
  canManage,
  savingId,
  lockedReason,
  onChangeRole,
  onRemove,
}) {
  return (
    <div className={WRAP}>
      <table className={TABLE}>
        <thead className={HEAD}>
          <tr>
            <th scope="col" className={HEAD_CELL}>
              Integrante
            </th>
            <th scope="col" className={`${HEAD_CELL} ${ROLE_COL}`}>
              Rol
            </th>
            {canManage && (
              <th scope="col" className={ACTIONS_COL}>
                <span className="sr-only">Acciones</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {members.map((member) => (
            <MemberRow
              key={member.id}
              member={member}
              isMe={member.id === meId}
              assignableRoles={assignableRoles}
              lockedReason={lockedReason(member)}
              canManage={canManage}
              isSaving={savingId === member.id}
              onChangeRole={onChangeRole}
              onRemove={onRemove}
            />
          ))}
        </tbody>
      </table>
    </div>
  )
}
