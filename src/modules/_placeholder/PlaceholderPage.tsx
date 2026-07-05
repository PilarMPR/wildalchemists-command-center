type Props = { title: string }

/**
 * Generic "coming soon" screen used by every not-yet-built module. Keeps the
 * nav honest — the module is registered and routable, just not implemented.
 */
export default function PlaceholderPage({ title }: Props) {
  return (
    <div className="placeholder">
      <span className="placeholder__badge">Coming soon</span>
      <h1 className="placeholder__title">{title}</h1>
      <p className="placeholder__text">
        The <strong>{title}</strong> module isn’t built yet. It’s registered in the
        Command Center shell and will slot in here once implemented.
      </p>
    </div>
  )
}
