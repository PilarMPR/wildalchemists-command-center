import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="placeholder">
      <span className="placeholder__badge">404</span>
      <h1 className="placeholder__title">Page not found</h1>
      <p className="placeholder__text">That route doesn’t exist.</p>
      <Link to="/kanban" className="btn">
        Go to Kanban
      </Link>
    </div>
  )
}
