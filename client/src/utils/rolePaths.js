export const ROLE_HOME_ROUTES = {
  ADMIN: '/admin',
  SME: '/sme',
  DES: '/designer',
};

export function getRoleHomePath(role) {
  return ROLE_HOME_ROUTES[role] || '/login';
}
