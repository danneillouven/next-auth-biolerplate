import { Badge } from '@/components/ui/badge'
export function PermissionPills({ permissions }: { permissions: string[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {permissions.length ? (
        permissions.map((key) => (
          <Badge key={key} variant="secondary">
            {key}
          </Badge>
        ))
      ) : (
        <span className="text-sm text-muted-foreground">
          No permissions assigned
        </span>
      )}
    </div>
  )
}
