import { useState } from 'react'
import { ShieldCheck, UserRound } from 'lucide-react'
import { RemoveMemberDialog } from './RemoveMemberDialog'
import type { WorkspaceMember } from '@/features/members/types/member'

type MemberListProps = {
  currentUserId: string | null
  isWorkspaceOwner: boolean
  members: WorkspaceMember[]
  onRemove: (memberId: string) => Promise<unknown>
  onRoleChange: (memberId: string, role: 'OWNER' | 'MEMBER') => Promise<unknown>
  ownerCount: number
  pendingMemberId: string | null
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean).slice(0, 2)
  return parts.map((part) => Array.from(part)[0]?.toLocaleUpperCase() ?? '').join('') || '?'
}

function MemberRow({
  currentUserId,
  isWorkspaceOwner,
  member,
  onRemove,
  onRoleChange,
  ownerCount,
  pendingMemberId,
}: Omit<MemberListProps, 'members'> & { member: WorkspaceMember }) {
  const [confirmOpen, setConfirmOpen] = useState(false)
  const name = member.user?.name || 'Unknown user'
  const isSelf = !!currentUserId && member.user?.id === currentUserId
  const cannotRemoveLastOwner = member.role === 'OWNER' && ownerCount <= 1
  const pending = pendingMemberId === member.id

  return (
    <li className="member-row">
      <div className="member-identity">
        <span aria-hidden="true" className="member-avatar">{member.user ? initials(member.user.name) : <UserRound className="size-4" />}</span>
        <div className="member-copy">
          <p className="member-name">
            {name}
            {isSelf && <span className="member-you-badge">You</span>}
          </p>
          {member.user?.email && <p className="member-email">{member.user.email}</p>}
        </div>
      </div>

      <div className="member-role-cell">
        {isWorkspaceOwner ? (
          <>
            <label className="sr-only" htmlFor={`member-role-${member.id}`}>Role for {name}</label>
            <select
              className="member-role-select"
              disabled={pending}
              id={`member-role-${member.id}`}
              onChange={(event) => {
                const role = event.target.value
                if (role === 'OWNER' || role === 'MEMBER') void onRoleChange(member.id, role)
              }}
              value={member.role}
            >
              <option value="OWNER">Owner</option>
              <option disabled={member.role === 'OWNER' && ownerCount <= 1} value="MEMBER">Member</option>
            </select>
          </>
        ) : (
          <span className={`member-role-badge${member.role === 'OWNER' ? ' is-owner' : ''}`}>
            {member.role === 'OWNER' && <ShieldCheck aria-hidden="true" className="size-3.5" />}
            {member.role === 'OWNER' ? 'Owner' : 'Member'}
          </span>
        )}
      </div>

      {isWorkspaceOwner && (
        <div className="member-actions">
          {cannotRemoveLastOwner ? (
            <span className="member-last-owner-note">Only owner</span>
          ) : (
            <button
              className="member-remove-button"
              disabled={pending}
              onClick={() => setConfirmOpen(true)}
              type="button"
            >
              {isSelf ? 'Remove yourself' : 'Remove'}
            </button>
          )}
        </div>
      )}

      {isWorkspaceOwner && !cannotRemoveLastOwner && (
        <RemoveMemberDialog
          isSelf={isSelf}
          memberName={name}
          onClose={() => setConfirmOpen(false)}
          onRemove={() => onRemove(member.id)}
          open={confirmOpen}
        />
      )}
    </li>
  )
}

export function MemberList(props: MemberListProps) {
  return (
    <ul aria-label="Workspace members" className="member-list">
      {props.members.map((member) => (
        <MemberRow key={member.id} {...props} member={member} />
      ))}
    </ul>
  )
}
