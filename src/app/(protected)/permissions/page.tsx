import Screen from '@/features/permissions/permissions-screen'
import { ProtectedScreen } from '@/app/protected-screen'
export default function Page() {
  return (
    <ProtectedScreen permission="permissions.read" path="/permissions">
      <Screen />
    </ProtectedScreen>
  )
}
