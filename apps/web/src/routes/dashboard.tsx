import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import DashboardPage from '../pages/Dashboard'
import DashboardLayout from '../layout/DashboardLayout'

export const Route = createFileRoute('/dashboard')({
  beforeLoad: ({ context, location }) => {
    if (!context.auth.isAuthenticated()) throw redirect({ to: '/login', search: { redirect: location.href } })
  },
  component: () => (
    <DashboardLayout>
      <DashboardPage />
      <Outlet />
    </DashboardLayout>
  ),
})
