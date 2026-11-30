import { useDeferredValue, useEffect, useState } from 'react'
import { useNavigation } from '@/app/navigation'
import type { ViewMode } from '@/lib/admin-page-helpers'
export function useScreenState(key: string) {
  const navigation = useNavigation()
  const params = new URLSearchParams(navigation.search)
  const [search, setSearch] = useState(params.get('q') ?? '')
  useEffect(
    () => setSearch(new URLSearchParams(navigation.search).get('q') ?? ''),
    [navigation.search],
  )
  const [remembered, setRemembered] = useState<ViewMode>('list')
  useEffect(() => {
    let value: string | null = null
    try {
      value = localStorage.getItem(`${key}:view`)
    } catch {}
    if (value === 'list' || value === 'grid' || value === 'table')
      setRemembered(value)
  }, [key])
  const routeView = params.get('view')
  const view: ViewMode =
    routeView === 'list' || routeView === 'grid' || routeView === 'table'
      ? routeView
      : remembered
  function update(values: Record<string, string | undefined>, replace = false) {
    const next = new URLSearchParams(navigation.search)
    Object.entries(values).forEach(([k, v]) =>
      v === undefined ? next.delete(k) : next.set(k, v),
    )
    navigation.go(
      `${navigation.pathname}${next.size ? `?${next}` : ''}`,
      replace,
    )
  }
  function setView(value: ViewMode) {
    setRemembered(value)
    try {
      localStorage.setItem(`${key}:view`, value)
    } catch {}
    update({ view: value })
  }
  return {
    params,
    search,
    setSearch,
    deferredSearch: useDeferredValue(search.trim()),
    view,
    setView,
    update,
    close: () =>
      update({
        dialog: undefined,
        id: undefined,
        editTab: undefined,
        detailTab: undefined,
      }),
  }
}
