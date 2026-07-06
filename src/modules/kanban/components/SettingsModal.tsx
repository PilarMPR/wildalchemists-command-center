import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import Modal from '../../../ui/Modal'
import { useAuth } from '../../../lib/auth/useAuth'
import { useProjectSettings } from '../hooks/useProjectSettings'
import { saveSettings } from '../data/settings'
import { DEFAULT_SETTINGS, type BoardSettings } from '../model'

const ICON_OPTIONS = [
  'PenTool', 'Palette', 'Code', 'Gamepad2', 'Music', 'Film', 'Box', 'Sparkles',
  'Wrench', 'FileText', 'Bug', 'Rocket',
]
const genId = () => crypto.randomUUID().slice(0, 8)

type SimpleList = 'statuses' | 'priorities' | 'urgencies'

export default function SettingsModal({ onClose }: { onClose: () => void }) {
  const { role } = useAuth()
  const { settings, loading } = useProjectSettings()
  const [draft, setDraft] = useState<BoardSettings | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const canEdit = role === 'owner'

  // Seed the working copy once — from existing settings, or defaults if none yet.
  useEffect(() => {
    if (!loading && draft === null) setDraft(settings ?? DEFAULT_SETTINGS)
  }, [loading, settings, draft])

  function editSimple(
    list: SimpleList,
    idx: number,
    patch: Partial<{ label: string; color: string }>,
  ) {
    setDraft((d) =>
      d ? { ...d, [list]: d[list].map((it, i) => (i === idx ? { ...it, ...patch } : it)) } : d,
    )
  }
  function addSimple(list: SimpleList) {
    setDraft((d) =>
      d
        ? { ...d, [list]: [...d[list], { id: genId(), label: 'New', color: '#8b93a7', order: d[list].length }] }
        : d,
    )
  }
  function removeSimple(list: SimpleList, idx: number) {
    setDraft((d) => (d ? { ...d, [list]: d[list].filter((_, i) => i !== idx) } : d))
  }

  function renderSimple(list: SimpleList, title: string) {
    if (!draft) return null
    return (
      <section className="settings-section">
        <div className="settings-section__head">
          <h3>{title}</h3>
          {canEdit && (
            <button className="btn btn--ghost btn--sm" type="button" onClick={() => addSimple(list)}>
              <Plus size={14} /> Add
            </button>
          )}
        </div>
        <ul className="settings-list">
          {draft[list].map((it, i) => (
            <li className="settings-row" key={it.id}>
              <input
                type="color"
                value={it.color}
                disabled={!canEdit}
                onChange={(e) => editSimple(list, i, { color: e.target.value })}
                aria-label={`${title} color`}
              />
              <input
                type="text"
                className="settings-row__label"
                value={it.label}
                disabled={!canEdit}
                onChange={(e) => editSimple(list, i, { label: e.target.value })}
              />
              {canEdit && (
                <button
                  className="settings-row__del"
                  type="button"
                  onClick={() => removeSimple(list, i)}
                  aria-label={`Remove ${it.label}`}
                >
                  <Trash2 size={15} />
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>
    )
  }

  // ---- Areas (label + color + icon + subcategories) ----
  function editArea(idx: number, patch: Partial<{ label: string; color: string; icon: string }>) {
    setDraft((d) =>
      d ? { ...d, areas: d.areas.map((a, i) => (i === idx ? { ...a, ...patch } : a)) } : d,
    )
  }
  function addArea() {
    setDraft((d) =>
      d
        ? { ...d, areas: [...d.areas, { id: genId(), label: 'New area', color: '#8b93a7', icon: 'Box', subcategories: [] }] }
        : d,
    )
  }
  function removeArea(idx: number) {
    setDraft((d) => (d ? { ...d, areas: d.areas.filter((_, i) => i !== idx) } : d))
  }
  function addSub(areaIdx: number) {
    setDraft((d) =>
      d
        ? {
            ...d,
            areas: d.areas.map((a, i) =>
              i === areaIdx ? { ...a, subcategories: [...a.subcategories, { id: genId(), label: 'New' }] } : a,
            ),
          }
        : d,
    )
  }
  function editSub(areaIdx: number, subIdx: number, label: string) {
    setDraft((d) =>
      d
        ? {
            ...d,
            areas: d.areas.map((a, i) =>
              i === areaIdx
                ? { ...a, subcategories: a.subcategories.map((s, j) => (j === subIdx ? { ...s, label } : s)) }
                : a,
            ),
          }
        : d,
    )
  }
  function removeSub(areaIdx: number, subIdx: number) {
    setDraft((d) =>
      d
        ? {
            ...d,
            areas: d.areas.map((a, i) =>
              i === areaIdx ? { ...a, subcategories: a.subcategories.filter((_, j) => j !== subIdx) } : a,
            ),
          }
        : d,
    )
  }

  async function onSave() {
    if (!draft) return
    setSaving(true)
    setError(null)
    const normalized: BoardSettings = {
      statuses: draft.statuses.map((s, i) => ({ ...s, order: i })),
      priorities: draft.priorities.map((s, i) => ({ ...s, order: i })),
      urgencies: draft.urgencies.map((s, i) => ({ ...s, order: i })),
      areas: draft.areas,
    }
    try {
      await saveSettings(normalized)
      onClose()
    } catch {
      setError('Save failed — only the owner can change settings.')
    } finally {
      setSaving(false)
    }
  }

  const footer = (
    <>
      {error && <span className="auth-error">{error}</span>}
      <button className="btn btn--ghost" type="button" onClick={onClose}>
        Cancel
      </button>
      <button className="btn" type="button" onClick={onSave} disabled={!canEdit || saving || !draft}>
        {saving ? 'Saving…' : 'Save'}
      </button>
    </>
  )

  return (
    <Modal title="Settings" onClose={onClose} footer={footer} wide>
      {!draft ? (
        <p className="column__empty">Loading settings…</p>
      ) : (
        <div className="settings-grid">
          {!canEdit && (
            <p className="auth-warn">Only the project owner can change these settings.</p>
          )}
          {renderSimple('statuses', 'Statuses')}
          {renderSimple('priorities', 'Priorities')}
          {renderSimple('urgencies', 'Urgencies')}

          <section className="settings-section">
            <div className="settings-section__head">
              <h3>Areas</h3>
              {canEdit && (
                <button className="btn btn--ghost btn--sm" type="button" onClick={addArea}>
                  <Plus size={14} /> Add
                </button>
              )}
            </div>
            <ul className="settings-list">
              {draft.areas.map((a, i) => (
                <li className="settings-area" key={a.id}>
                  <div className="settings-row">
                    <input
                      type="color"
                      value={a.color}
                      disabled={!canEdit}
                      onChange={(e) => editArea(i, { color: e.target.value })}
                      aria-label="Area color"
                    />
                    <input
                      type="text"
                      className="settings-row__label"
                      value={a.label}
                      disabled={!canEdit}
                      onChange={(e) => editArea(i, { label: e.target.value })}
                    />
                    <select
                      className="settings-row__icon"
                      value={a.icon}
                      disabled={!canEdit}
                      onChange={(e) => editArea(i, { icon: e.target.value })}
                      aria-label="Area icon"
                    >
                      {ICON_OPTIONS.map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </select>
                    {canEdit && (
                      <button
                        className="settings-row__del"
                        type="button"
                        onClick={() => removeArea(i)}
                        aria-label={`Remove ${a.label}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                  <div className="settings-subs">
                    {a.subcategories.map((s, j) => (
                      <span className="settings-sub" key={s.id}>
                        <input
                          type="text"
                          value={s.label}
                          disabled={!canEdit}
                          onChange={(e) => editSub(i, j, e.target.value)}
                        />
                        {canEdit && (
                          <button type="button" onClick={() => removeSub(i, j)} aria-label="Remove sub-category">
                            <Trash2 size={13} />
                          </button>
                        )}
                      </span>
                    ))}
                    {canEdit && (
                      <button className="settings-sub__add" type="button" onClick={() => addSub(i)}>
                        <Plus size={13} /> sub-category
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </Modal>
  )
}
