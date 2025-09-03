import { createRootRouteWithContext, Outlet, useNavigate, useRouterState } from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/router-devtools'
import { AnimatePresence, motion } from 'framer-motion'
import type { RouterContext } from '../router'
import { useAuth } from '../contexts/Auth'
import { useEffect, useMemo } from 'react'

function RouteBody() {
  const key = useRouterState({ select: (s) => s.location.href })
  const navigate = useNavigate()
  const { pathname, href } = useRouterState({ select: (s) => ({ pathname: s.location.pathname, href: s.location.href }) })
  const auth = useAuth()
  const authed = useMemo(() => auth.isAuthenticated(), [auth, key])

  useEffect(() => {
    if (!authed && pathname !== '/login') {
      navigate({ to: '/login', search: { redirect: href }, replace: true })
    }
  }, [authed, pathname, href, navigate])

  return (
    <>
      <AnimatePresence mode="wait">
        <motion.div
          key={key}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.14 }}
        >
          <Outlet />
        </motion.div>
      </AnimatePresence>
      {import.meta.env.DEV && <TanStackRouterDevtools position="bottom-right" />}
    </>
  )
}

function NotFoundRedirect() {
  const navigate = useNavigate()
  useEffect(() => {
    navigate({ to: '/login', replace: true })
  }, [navigate])
  return null
}

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RouteBody,
  notFoundComponent: NotFoundRedirect,
})
