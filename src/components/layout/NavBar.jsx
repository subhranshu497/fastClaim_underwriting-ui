import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import './NavBar.css'

export default function NavBar() {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/')
  }

  return (
    <header className="navbar">
      <div className="navbar__inner container">
        <NavLink to={isAuthenticated ? '/dashboard' : '/'} className="navbar__brand">
          <span className="navbar__logo" aria-hidden="true">FC</span>
          FastClaim Underwriting
        </NavLink>

        {isAuthenticated && (
          <nav className="navbar__links" aria-label="Primary">
            <NavLink to="/dashboard" end className={({ isActive }) => (isActive ? 'is-active' : '')}>
              Dashboard
            </NavLink>
            <NavLink
              to="/dashboard?panel=new-claim"
              className={({ isActive }) => (isActive ? 'is-active' : '')}
            >
              Submit New Claim
            </NavLink>
            <NavLink
              to="/dashboard?panel=pending"
              className={({ isActive }) => (isActive ? 'is-active' : '')}
            >
              Pending Claims
            </NavLink>
            <NavLink
              to="/dashboard?panel=settings"
              className={({ isActive }) => (isActive ? 'is-active' : '')}
            >
              Account Settings
            </NavLink>
          </nav>
        )}

        <div className="navbar__actions">
          {isAuthenticated ? (
            <>
              <span className="navbar__user">Hi, {user.name.split(' ')[0]}</span>
              <button type="button" className="navbar__logout" onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <a
                href="#learn-more"
                className="navbar__learn-more"
                onClick={(event) => {
                  if (window.location.pathname !== '/') return
                  event.preventDefault()
                  document.getElementById('learn-more')?.scrollIntoView({ behavior: 'smooth' })
                }}
              >
                Learn More
              </a>
              <button type="button" className="navbar__cta" onClick={() => navigate('/login')}>
                Get Started
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}