import { createFileRoute } from '@tanstack/react-router'
import AssignorsPage from '../pages/Dashboard/Assignors'
import DashboardLayout from '../layout/DashboardLayout'

export const Route = createFileRoute('/assignors')({
  component: () => (
    <DashboardLayout>
      <AssignorsPage />
    </DashboardLayout>
  )
})
