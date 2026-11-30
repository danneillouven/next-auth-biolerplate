import type { ViewMode } from '@/lib/admin-page-helpers';

const viewModes = new Set<ViewMode>(['list', 'grid', 'table']);

const storagePrefix = 'auth-boilerplate:view-mode:';

const canUseStorage = () =>
	typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';

export function getRememberedViewMode(key: string): ViewMode | null {
	if (!canUseStorage()) return null;

	const value = window.localStorage.getItem(`${storagePrefix}${key}`);
	return viewModes.has(value as ViewMode) ? (value as ViewMode) : null;
}

export function rememberViewMode(key: string, viewMode: ViewMode) {
	if (!canUseStorage()) return;

	window.localStorage.setItem(`${storagePrefix}${key}`, viewMode);
}

export function getResolvedViewMode({
	key,
	routeViewMode,
}: {
	key: string;
	routeViewMode: ViewMode;
}) {
	return getRememberedViewMode(key) ?? routeViewMode;
}

export function getRememberedViewModeForRoute(key: string) {
	return getRememberedViewMode(key);
}
