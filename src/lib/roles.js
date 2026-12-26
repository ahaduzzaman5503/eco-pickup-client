export const DASHBOARD_PATHS = {
  customer: "/dashboard",
  operator: "/operator/dashboard",
  admin: "/admin/dashboard",
};

export function getDashboardPath(role) {
  return DASHBOARD_PATHS[role] || DASHBOARD_PATHS.customer;
}
