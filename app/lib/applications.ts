/**
 * A placement is an application with `status: "accepted"` AND `placement.confirmed === true` —
 * the API stores no "placement confirmed" status (see the dashboard metrics contract). Use this
 * wherever an application's status is shown or counted, so a placed application reads
 * "Placement confirmed" instead of "Accepted", matching the dashboard numbers.
 */
export function applicationBucket(app: { status: string; placement?: { confirmed?: boolean } | null }) {
  return app.status === "accepted" && app.placement?.confirmed ? "placement confirmed" : app.status;
}
