import AuthScreen from '@/features/auth/auth-screen'
import { ProtectedScreen } from '@/app/protected-screen'
export default function Page() {
  return (
    <ProtectedScreen allowInitial path="/change-password">
      <AuthScreen kind="change-password" />
    </ProtectedScreen>
  )
}
