import type { ReactNode } from 'react'
import { MoreVertical, Pencil, Trash } from 'lucide-react'
import { EntityGridCard, EntityListCard } from '@/components/entity-cards'
import {
  entityGrid,
  entityList,
  entityTable,
  staggerChildren,
} from '@/components/entity-view-styles'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { popoverMenu } from '@/components/popover-menu-styles'
import { initials } from '@/lib/admin-page-helpers'
import type { ViewMode } from '@/lib/admin-page-helpers'
export type EntityItem = {
  id: string
  title: string
  subtitle: string
  image?: string | null
  badges?: ReactNode
  meta?: ReactNode
}
export function EntityCollection({
  items,
  view,
  onDetails,
  onEdit,
  onDelete,
}: {
  items: EntityItem[]
  view: ViewMode
  onDetails: (id: string) => void
  onEdit?: (id: string) => void
  onDelete?: (id: string) => void
}) {
  function actions(item: EntityItem) {
    return (
      (onEdit || onDelete) && (
        <div onClick={(event) => event.stopPropagation()}>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                aria-label={`Actions for ${item.title}`}
                variant="ghost"
                size="icon"
                className="size-8 shrink-0"
              >
                <MoreVertical />
              </Button>
            </PopoverTrigger>
            <PopoverContent
              align="end"
              className={`w-40 ${popoverMenu.content}`}
            >
              <div className={popoverMenu.list}>
                {onEdit && (
                  <Button
                    variant="ghost"
                    className="w-full justify-start"
                    onClick={() => onEdit(item.id)}
                  >
                    <Pencil />
                    Edit
                  </Button>
                )}
                {onDelete && (
                  <Button
                    variant="ghost"
                    className="w-full justify-start text-destructive"
                    onClick={() => onDelete(item.id)}
                  >
                    <Trash />
                    Delete
                  </Button>
                )}
              </div>
            </PopoverContent>
          </Popover>
        </div>
      )
    )
  }
  function avatar(item: EntityItem, grid = false) {
    return (
      <Avatar
        className={grid ? 'h-full w-full rounded-[inherit]' : entityList.avatar}
      >
        <AvatarImage src={item.image ?? undefined} alt="" />
        <AvatarFallback
          className={grid ? entityGrid.initials : entityList.initials}
        >
          {initials(item.title)}
        </AvatarFallback>
      </Avatar>
    )
  }
  function keyDown(event: React.KeyboardEvent, id: string) {
    if (event.target !== event.currentTarget) return
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onDetails(id)
    }
  }
  if (view === 'table')
    return (
      <div className={entityTable.wrapper}>
        <table className={entityTable.table}>
          <thead className={entityTable.head}>
            <tr>
              <th className={entityTable.th}>Name</th>
              <th className={entityTable.th}>Roles / permissions</th>
              <th className={entityTable.th}>Status</th>
              <th className={entityTable.thRight}>Actions</th>
            </tr>
          </thead>
          <tbody className={entityTable.body}>
            {items.map((item) => (
              <tr
                key={item.id}
                tabIndex={0}
                onKeyDown={(event) => keyDown(event, item.id)}
                onClick={() => onDetails(item.id)}
                className={`${entityTable.clickableRow} focus-visible:outline-2 focus-visible:outline-ring`}
              >
                <td className={entityTable.td}>
                  <div className={entityTable.primary}>{item.title}</div>
                  <div className={entityTable.secondary}>{item.subtitle}</div>
                </td>
                <td className={entityTable.td}>{item.badges || '-'}</td>
                <td className={entityTable.td}>{item.meta || '-'}</td>
                <td className={entityTable.tdRight}>{actions(item)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  return (
    <div
      className={
        view === 'grid'
          ? `grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 ${staggerChildren}`
          : `space-y-3 ${staggerChildren}`
      }
    >
      {items.map((item) =>
        view === 'grid' ? (
          <EntityGridCard
            key={item.id}
            onClick={() => onDetails(item.id)}
            onKeyDown={(event) => keyDown(event, item.id)}
            mediaClassName={entityGrid.media}
            media={avatar(item, true)}
            overlay={
              <div className="absolute top-1 right-1">{actions(item)}</div>
            }
            contentClassName={entityGrid.content}
            content={
              <>
                <div className={entityGrid.title}>{item.title}</div>
                <div className={entityGrid.meta}>{item.subtitle}</div>
                <div className={entityGrid.footer}>
                  <div className="min-w-0">{item.badges}</div>
                  {item.meta}
                </div>
              </>
            }
          />
        ) : (
          <EntityListCard
            key={item.id}
            onClick={() => onDetails(item.id)}
            onKeyDown={(event) => keyDown(event, item.id)}
            media={avatar(item)}
            actions={actions(item)}
            content={
              <>
                <div className="min-w-0 flex-1">
                  <div className={entityList.title}>{item.title}</div>
                  <div className={entityList.meta}>{item.subtitle}</div>
                </div>
                <div className="flex min-w-0 flex-wrap gap-1">
                  {item.badges}
                </div>
                <div className={entityList.valueGroup}>{item.meta}</div>
              </>
            }
          />
        ),
      )}
    </div>
  )
}
