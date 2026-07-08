import { useState } from 'react'
import { UserPlus, RefreshCw, Copy, Check } from 'lucide-react'
import Modal from '../../../ui/Modal'
import { useAuth } from '../../../lib/auth/useAuth'
import { normalizeHandle } from '../../../lib/auth/handle'
import type { Member } from '../../kanban/model'
import { useMembers } from '../hooks/useMembers'
import { createMember, setMemberDisabled, setMemberRole } from '../data/users'

function genCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(8))
  return [...bytes].map((b) => (b % 36).toString(36)).join('')
}

export default function TeamPage() {
  const { user, role } = useAuth()
  const { members, loading, error } = useMembers()

  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [newRole, setNewRole] = useState<'owner' | 'editor'>('editor')
  const [busy, setBusy] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [created, setCreated] = useState<{ name: string; code: string } | null>(null)
  const [rowError, setRowError] = useState<string | null>(null)
  const [resetTarget, setResetTarget] = useState<Member | null>(null)

  // The Team nav is owner-gated in the sidebar, but guard the page too in case
  // someone reaches /team by URL. Real enforcement is in firestore.rules.
  if (role !== 'owner') {
    return (
      <div className="team">
        <p className="auth-lead">Only the owner can manage the team.</p>
      </div>
    )
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setFormError(null)
    setCreated(null)
    try {
      await createMember({ name, code, role: newRole })
      setCreated({ name: name.trim(), code })
      setName('')
      setCode('')
      setNewRole('editor')
    } catch (err) {
      setFormError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  async function changeRole(uid: string, value: 'owner' | 'editor') {
    setRowError(null)
    try {
      await setMemberRole(uid, value)
    } catch {
      setRowError('Could not change role. Check your access and that rules are deployed.')
    }
  }

  async function toggleDisabled(m: Member) {
    setRowError(null)
    try {
      await setMemberDisabled(m.uid, !m.disabled)
    } catch {
      setRowError('Could not update access. Check your access and that rules are deployed.')
    }
  }

  const previewHandle = normalizeHandle(name)

  return (
    <div className="team">
      <div className="team__head">
        <h1 className="team__title">Team</h1>
        <p className="team__sub">
          Create teammates who sign in with a name and a code you give them. Owner
          accounts sign in with Google.
        </p>
      </div>

      {/* ---- Create ------------------------------------------------------- */}
      <section className="settings-section">
        <div className="settings-section__head">
          <h3>Add a teammate</h3>
        </div>

        <form className="team-form" onSubmit={handleCreate}>
          <label className="field">
            Name
            <input
              type="text"
              value={name}
              placeholder="e.g. Alice"
              onChange={(e) => setName(e.target.value)}
              autoComplete="off"
            />
          </label>
          <label className="field">
            Code
            <div className="team-code-input">
              <input
                type="text"
                value={code}
                placeholder="at least 6 characters"
                onChange={(e) => setCode(e.target.value)}
                autoComplete="off"
              />
              <button
                className="btn btn--ghost btn--sm"
                type="button"
                onClick={() => setCode(genCode())}
              >
                <RefreshCw size={14} /> Generate
              </button>
            </div>
          </label>
          <label className="field">
            Role
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as 'owner' | 'editor')}
            >
              <option value="editor">Editor</option>
              <option value="owner">Owner</option>
            </select>
          </label>
          <button className="btn" type="submit" disabled={busy || !name || !code}>
            <UserPlus size={16} /> {busy ? 'Creating…' : 'Create'}
          </button>
        </form>

        {previewHandle && !created && (
          <p className="team-hint">
            They’ll sign in with the name <strong>{previewHandle}</strong> and the code above.
          </p>
        )}
        {formError && <p className="auth-error">{formError}</p>}
        {created && (
          <p className="team-created">
            <Check size={15} /> Created <strong>{created.name}</strong>. Give them their
            code now — it won’t be shown again: <code>{created.code}</code>
          </p>
        )}
      </section>

      {/* ---- Roster ------------------------------------------------------- */}
      <section className="settings-section">
        <div className="settings-section__head">
          <h3>Members</h3>
        </div>

        {rowError && <p className="auth-error">{rowError}</p>}
        {error && <p className="auth-error">{error}</p>}
        {loading ? (
          <p className="team-hint">Loading…</p>
        ) : (
          <table className="team-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Sign-in</th>
                <th>Role</th>
                <th>Status</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {members.map((m) => {
                const isSelf = m.uid === user?.uid
                const isCodeUser = !!m.handle
                return (
                  <tr key={m.uid} className={m.disabled ? 'is-disabled' : ''}>
                    <td>
                      <span className="team-dot" style={{ background: m.color }} />
                      {m.displayName}
                      {isSelf && <span className="team-you">you</span>}
                    </td>
                    <td>{isCodeUser ? m.handle : 'Google'}</td>
                    <td>
                      <select
                        value={m.role}
                        disabled={isSelf}
                        title={isSelf ? 'You can’t change your own role' : undefined}
                        onChange={(e) =>
                          changeRole(m.uid, e.target.value as 'owner' | 'editor')
                        }
                      >
                        <option value="editor">Editor</option>
                        <option value="owner">Owner</option>
                      </select>
                    </td>
                    <td>{m.disabled ? 'Revoked' : 'Active'}</td>
                    <td className="team-actions">
                      {isCodeUser && (
                        <button
                          className="btn btn--ghost btn--sm"
                          type="button"
                          onClick={() => setResetTarget(m)}
                        >
                          Reset code
                        </button>
                      )}
                      <button
                        className="btn btn--ghost btn--sm"
                        type="button"
                        disabled={isSelf}
                        title={isSelf ? 'You can’t revoke yourself' : undefined}
                        onClick={() => toggleDisabled(m)}
                      >
                        {m.disabled ? 'Restore' : 'Revoke'}
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </section>

      {resetTarget && (
        <ResetCodeModal member={resetTarget} onClose={() => setResetTarget(null)} />
      )}
    </div>
  )
}

/** Code resets can't run in the browser (no real inbox, no admin from the client),
 *  so this guides the owner to the one local command that does it. */
function ResetCodeModal({ member, onClose }: { member: Member; onClose: () => void }) {
  const [copied, setCopied] = useState(false)
  const command = `node scripts/setPassword.mjs ${member.handle} <new-code>`

  async function copy() {
    try {
      await navigator.clipboard.writeText(command)
      setCopied(true)
    } catch {
      /* clipboard unavailable — the command is visible to copy manually */
    }
  }

  return (
    <Modal title={`Reset ${member.displayName}’s code`} onClose={onClose}>
      <p className="team-hint">
        For security, code resets run from your machine (they can’t be done in the
        browser). Replace <code>&lt;new-code&gt;</code> with the new code, run this in
        the project folder, then give them the new code:
      </p>
      <div className="team-cmd">
        <code>{command}</code>
        <button className="btn btn--ghost btn--sm" type="button" onClick={copy}>
          {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
    </Modal>
  )
}
