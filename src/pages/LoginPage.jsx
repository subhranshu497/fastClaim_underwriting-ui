import { useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Button from '../components/common/Button'
import './LoginPage.css'

export default function LoginPage() {
  const { login } = useAuth()
  const location = useLocation()

  function handleLogin() {
    login(location.state?.from?.pathname || '/dashboard')
  }

  return (
    <div className="login page-fade-in">
      <div className="login__card">
        <h1>Welcome back</h1>
        <p className="login__subtitle">Sign in to access the FastClaim Underwriting Processing platform.</p>

        <Button size="lg" className="login__submit" onClick={handleLogin}>
          Log In
        </Button>
      </div>
    </div>
  )
}