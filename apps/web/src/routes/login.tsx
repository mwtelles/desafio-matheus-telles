import { createFileRoute, redirect } from '@tanstack/react-router'
import LoginPage from '../pages/Auth/Login'
import AuthLayout from '../layout/AuthLayout'

export const Route = createFileRoute('/login')({
  beforeLoad: ({ context }) => {
    if (context.auth.isAuthenticated()) throw redirect({ to: '/dashboard' })
  },
  component: () => (
    <AuthLayout>
      <LoginPage />
    </AuthLayout>
  )
})
