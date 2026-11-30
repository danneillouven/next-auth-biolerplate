import { ProtectedScreen } from '@/app/protected-screen'
export default function Page() {
  return (
    <ProtectedScreen path="/forbidden">
      <div className="p-6">
        <h2 className="text-xl font-semibold">Access restricted</h2>
        <p className="mt-2 text-muted-foreground">
          Your account has no access to the management pages. Contact an
          administrator.
        </p>
      </div>
    </ProtectedScreen>
  )
}
