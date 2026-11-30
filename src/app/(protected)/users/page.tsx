import Screen from '@/features/users/users-screen'
import { ProtectedScreen } from '@/app/protected-screen'
export default function Page() {
  return (
    <ProtectedScreen permission="users.read" path="/users">
      <Screen />
    </ProtectedScreen>
  )
}
