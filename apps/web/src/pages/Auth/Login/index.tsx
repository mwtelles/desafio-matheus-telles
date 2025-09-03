import React from 'react'
import * as S from './style'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useAuth } from '../../../contexts/Auth'
import { useNavigate, useRouterState } from '@tanstack/react-router'
import AuthLayout from '../../../layout/AuthLayout'
import Logo from '../../../components/Logo'

const schema = z.object({
  login: z.string().min(1, 'Informe o login'),
  password: z.string().min(1, 'Informe a senha'),
})

type FormData = z.infer<typeof schema>

const LoginPage: React.FC = () => {
  const { login: doLogin } = useAuth()
  const navigate = useNavigate()
  const redirectTo = useRouterState({ select: (s) => (s.location.search as any).redirect as string | undefined })
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({ resolver: zodResolver(schema) })

  const onSubmit = async (data: FormData) => {
    await doLogin(data.login, data.password)
    navigate({ to: redirectTo || '/dashboard' })
  }

  return (
      <S.Stack
        initial="hidden"
        animate="show"
        variants={{
          hidden: { opacity: 0, y: 8 },
          show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 120, damping: 16, staggerChildren: 0.06 } },
        }}
      >
        <S.Header variants={{ hidden: { opacity: 0, y: 6 }, show: { opacity: 1, y: 0 } }}>
          <Logo />
          <S.Badge>Bankme</S.Badge>
          <S.Title>Bem-vindo de volta</S.Title>
          <S.Subtitle>Acesse sua conta para acompanhar recebedores, prazos e integrações.</S.Subtitle>
        </S.Header>

        <S.Form
          onSubmit={handleSubmit(onSubmit)}
          variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } }}
        >
          <S.Label>
            Login
            <S.Input {...register('login')} placeholder="Digite seu login" />
            {errors.login && <S.Small>{errors.login.message}</S.Small>}
          </S.Label>

          <S.Label>
            Senha
            <S.Input type="password" {...register('password')} placeholder="Digite sua senha" />
            {errors.password && <S.Small>{errors.password.message}</S.Small>}
          </S.Label>

          <S.Actions>
            <S.Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Entrando…' : 'Entrar'}
            </S.Button>
          </S.Actions>
        </S.Form>

        <S.Divider />

        <S.Muted variants={{ hidden: { opacity: 0 }, show: { opacity: 0.75 } }}>
          Ao entrar, você concorda com nossos Termos de Uso e Política de Privacidade.
        </S.Muted>
      </S.Stack>
  )
}

export default LoginPage
