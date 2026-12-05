export interface RouteInfo {
  path: string;
  title: string;
  summary: string;
}
export const SITE_ORIGIN: string;
export const SITE_BASE: string;
export const SITE_NAME: string;
export const NOT_FOUND_TITLE: string;
export function readRoutes(routesSource: string): RouteInfo[];
export function describeRoute(route: RouteInfo, siteDescription: string): string;
export function titleForRoute(route: RouteInfo): string;
export function urlForRoute(route: RouteInfo): string;
export function escapeAttribute(value: string): string;
export function renderRoutePage(html: string, route: RouteInfo, siteDescription: string): string;
export function renderNotFoundPage(html: string, siteDescription: string): string;
export function readSiteDescription(html: string): string;
