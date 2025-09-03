import React, { useEffect, useRef, useState } from 'react'
import * as S from './style'
import { motion, AnimatePresence } from 'framer-motion'

type UserLike = { name?: string; email?: string; avatarUrl?: string }

const getInitials = (name?: string) => {
  if (!name) return 'U'
  const parts = name.trim().split(' ').filter(Boolean)
  const first = parts[0]?.[0] ?? ''
  const last = parts.length > 1 ? parts[parts.length - 1][0] : ''
  return (first + last).toUpperCase()
}

const ProfileDropdown: React.FC<{ user?: UserLike | null; onLogout?: () => void }> = ({ user, onLogout }) => {
  const [open, setOpen] = useState(false)
  const btnRef = useRef<HTMLButtonElement | null>(null)
  const menuRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!open) return
      const target = e.target as Node
      if (menuRef.current?.contains(target) || btnRef.current?.contains(target)) return
      setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => (e.key === 'Escape' ? setOpen(false) : null)
    window.addEventListener('mousedown', onClick)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('mousedown', onClick)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const initials = getInitials(user?.name)
  const label = user?.name || user?.email || 'Usuário'

  const handleLogout = () => {
    onLogout?.()
    setOpen(false)
    btnRef.current?.focus()
  }

  return (
    <S.Root>
      <S.Trigger
        ref={btnRef}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {user?.avatarUrl ? (
          <S.AvatarImg src={user.avatarUrl} alt={label} />
        ) : (
          <S.AvatarFallback aria-hidden>{initials}</S.AvatarFallback>
        )}
        <S.TriggerText>
          <strong>{label}</strong>
          {user?.email && <span>{user.email}</span>}
        </S.TriggerText>
        <S.Chevron aria-hidden viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" /></S.Chevron>
      </S.Trigger>

      <AnimatePresence>
        {open && (
          <S.Menu
            ref={menuRef}
            as={motion.div}
            role="menu"
            initial={{ opacity: 0, scale: 0.96, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -2 }}
            transition={{ type: 'spring', stiffness: 240, damping: 18 }}
          >
            <S.MenuItem role="menuitem" data-danger onClick={handleLogout}>
              Sair
            </S.MenuItem>
          </S.Menu>
        )}
      </AnimatePresence>
    </S.Root>
  )
}

export default ProfileDropdown
