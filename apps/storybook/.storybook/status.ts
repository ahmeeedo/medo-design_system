/**
 * Component status – one source: the tag `status:<level>` in the meta of a component's stories.
 * Read by the docs page header (badge), the sidebar (marker) and the test “Status” (every component has exactly one,
 * the README says the same). The levels and the checklist for Stable: design.med-o.de, Component status.
 */
export const STATUSES = ['experimental', 'beta', 'stable', 'deprecated'] as const;
export type Status = (typeof STATUSES)[number];

export const STATUS: Record<Status, { label: string; tone: 'warning' | 'info' | 'success' | 'danger' }> = {
  experimental: { label: 'Experimental', tone: 'warning' },
  beta: { label: 'Beta', tone: 'info' },
  stable: { label: 'Stable', tone: 'success' },
  deprecated: { label: 'Deprecated', tone: 'danger' },
};

/** The status in a list of tags, e.g. ['autodocs', 'status:beta'] → 'beta'. */
export const statusOf = (tags: readonly string[] = []) => tags.map((t) => t.match(/^status:(\w+)$/)?.[1]).find((s): s is Status => STATUSES.includes(s as Status));
