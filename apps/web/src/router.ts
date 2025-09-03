import { createRouter } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'
import type { AuthContextValue } from './contexts/Auth'

export type RouterContext = {
  auth: AuthContextValue
}

export const router = createRouter({
  routeTree,
  context: { auth: undefined as unknown as AuthContextValue },
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
