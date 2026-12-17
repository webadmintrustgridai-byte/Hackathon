// Shared data-driven types for the TRUSTGRID.AI Hackathons platform.
// Any new industry hackathon should be addable by creating data only — no new page code.

export type HackathonStatus =
  | "UPCOMING"
  | "REGISTRATION_OPEN"
  | "REGISTRATION_CLOSED"
  | "LIVE"
  | "SUBMISSIONS_OPEN"
  | "JUDGING"
  | "RESULTS_PENDING"
  | "COMPLETED"
  | "CANCELLED"
  | "COMING_SOON";
export type PublishState = "DRAFT" | "PUBLISHED" | "UNPUBLISHED" | "ARCHIVED";
export type RegistrationStatus = "OPEN" | "CLOSED" | "WAITLIST" | "NOT_OPEN";
export type EntityStatus = "ACTIVE" | "INACTIVE";

export interface Industry {
  id: string;
  slug: string;
  name: string;
  description: string;
  image?: string;
  icon?: string;
  status: EntityStatus;
  displayOrder: number;
}

export interface Level {
  id: string;
  slug: string;
  name: string;
  description?: string;
  status: EntityStatus;
  displayOrder: number;
}

export interface HackathonSchedule {
  timezone: string;
  registrationStart?: string;
  registrationEnd?: string;
  hackathonStart?: string;
  hackathonEnd?: string;
  submissionStart?: string;
  submissionEnd?: string;
  judgingStart?: string;
  judgingEnd?: string;
  winnerAnnouncement?: string;
}

export interface TrackRequirement {
  id: string; // e.g. "R1.1"
  title: string;
  description: string;
  marks: number;
}

export interface TrackDeliverable {
  item: string;
  format: string;
}

export interface Track {
  id: string;
  slug: string;
  title: string;
  emoji?: string;
  shortDescription: string;
  problemStatement: string;
  requirements: TrackRequirement[];
  expectedOutcomes: string[];
  deliverables: TrackDeliverable[];
  scoringBreakdown: { criterion: string; marks: number; description: string }[];
  bonus: string;
  technologies: string[];
  dataSources?: string;
  fieldTrialRequirements?: string[];
  privacyRequirements?: string;
  status: PublishState;
  maxScore: number;
}

export interface Hackathon {
  id: string;
  slug: string;
  title: string;
  industry: string;
  industryId?: string;
  levelId?: string;
  tagline: string;
  description: string;
  status: HackathonStatus;
  autoStatus?: boolean;
  publishState: PublishState;
  startDate?: string;
  endDate?: string;
  schedule?: HackathonSchedule;
  duration: string;
  teamSize: string;
  maxScore: number;
  registrationStatus: RegistrationStatus;
  heroImage?: string;
  overview?: string;
  rules?: string[];
  tracks: Track[];
  eligibility?: string[];
  deliverables?: string[];
  faqs?: { question: string; answer: string }[];
  sponsors?: string[];
  technologyFocus: string[];
  registrationConfig?: {
    externalRoute?: string; // internal route to the registration flow, if any
    externalUrl?: string;
  };
  comingSoon?: boolean;
}
