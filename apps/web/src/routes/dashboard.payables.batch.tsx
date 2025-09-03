import { createFileRoute, redirect } from '@tanstack/react-router'
import BatchImportModal from '../pages/Dashboard/Payables/BatchModal'

export const Route = createFileRoute('/dashboard/payables/batch')({
  beforeLoad: ({ context, location }) => {
    if (!context.auth.isAuthenticated()) throw redirect({ to: '/login', search: { redirect: location.href } })
  },
  component: BatchImportModal,
})
