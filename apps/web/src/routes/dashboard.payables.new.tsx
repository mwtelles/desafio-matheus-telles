import { createFileRoute, redirect } from '@tanstack/react-router'
import NewPayableModal from '../pages/Dashboard/Payables/NewModal'

export const Route = createFileRoute('/dashboard/payables/new')({
  beforeLoad: ({ context, location }) => {
    if (!context.auth.isAuthenticated()) throw redirect({ to: '/login', search: { redirect: location.href } })
  },
  component: NewPayableModal,
})
