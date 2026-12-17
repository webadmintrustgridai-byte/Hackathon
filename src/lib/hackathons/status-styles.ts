import type { HackathonStatus } from "./types";

export const STATUS_STYLES: Record<HackathonStatus, string> = {
  LIVE: "border-primary/40 bg-primary/10 text-primary",
  UPCOMING: "border-level-yellow/40 bg-level-yellow/10 text-level-yellow",
  REGISTRATION_OPEN: "border-level-green/40 bg-level-green/10 text-level-green",
  REGISTRATION_CLOSED: "border-border bg-secondary text-muted-foreground",
  SUBMISSIONS_OPEN: "border-primary/40 bg-primary/10 text-primary",
  JUDGING: "border-level-orange/40 bg-level-orange/10 text-level-orange",
  RESULTS_PENDING: "border-level-orange/40 bg-level-orange/10 text-level-orange",
  COMPLETED: "border-border bg-secondary text-muted-foreground",
  CANCELLED: "border-destructive/40 bg-destructive/10 text-destructive",
  COMING_SOON: "border-border border-dashed bg-transparent text-muted-foreground",
};

export const STATUS_LABELS: Record<HackathonStatus, string> = {
  LIVE: "Live",
  UPCOMING: "Upcoming",
  REGISTRATION_OPEN: "Registration Open",
  REGISTRATION_CLOSED: "Registration Closed",
  SUBMISSIONS_OPEN: "Submissions Open",
  JUDGING: "Judging",
  RESULTS_PENDING: "Results Pending",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  COMING_SOON: "Coming Soon",
};
