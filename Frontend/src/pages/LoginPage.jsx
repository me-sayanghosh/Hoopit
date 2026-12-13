import AuthLayout from '../components/AuthLayout.jsx'
import LoginForm from '../components/LoginForm.jsx'
import { googleLoginUser, loginUser } from '../api/user.api.js'
import { useNavigate } from 'react-router-dom'

function LoginPage() {
  const navigate = useNavigate()

  return (
    <AuthLayout>
      <LoginForm
        onSubmit={loginUser}
        onGoogleSubmit={googleLoginUser}
        onSuccess={() => navigate('/dashboard')}
      />
    </AuthLayout>
  )
}

export default LoginPage
