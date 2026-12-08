const ADMIN_HOME = '/admin';

export function safeAdminRedirectPath(value: string | null, origin: string): string {
  if (!value) return ADMIN_HOME;

  try {
    const expectedOrigin = new URL(origin).origin;
    const target = new URL(value, expectedOrigin);
    const isAdminPath = target.pathname === ADMIN_HOME || target.pathname.startsWith(`${ADMIN_HOME}/`);

    if (target.origin !== expectedOrigin || !isAdminPath) return ADMIN_HOME;

    return `${target.pathname}${target.search}${target.hash}`;
  } catch {
    return ADMIN_HOME;
  }
}
