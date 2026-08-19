import type { EventEntity, Rsvp, RsvpStatus, TimeSlot, Vote } from "@/interfaces";
import { TIME_SLOTS } from "@/interfaces";

const EVENTS_KEY = "gruppio:events";
const VOTES_KEY_PREFIX = "gruppio:votes:";
const VOTER_NAME_PREFIX = "gruppio:voter-name:";
const RSVP_KEY_PREFIX = "gruppio:rsvp:";
const CREATOR_KEY_PREFIX = "gruppio:creator:";

// Events persisted before RSVP support won't have these fields yet.
type PersistedEvent = Omit<
  EventEntity,
  "status" | "confirmedDate" | "confirmedTime"
> &
  Partial<Pick<EventEntity, "status" | "confirmedDate" | "confirmedTime">>;

function withDefaults(event: PersistedEvent): EventEntity {
  return {
    status: "voting",
    confirmedDate: null,
    confirmedTime: null,
    ...event,
  };
}

function readEvents(): Record<string, PersistedEvent> {
  if (typeof window === "undefined") return {};
  const raw = window.localStorage.getItem(EVENTS_KEY);
  if (!raw) return {};
  try {
    return JSON.parse(raw) as Record<string, PersistedEvent>;
  } catch {
    return {};
  }
}

function writeEvents(events: Record<string, PersistedEvent>) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(EVENTS_KEY, JSON.stringify(events));
}

export interface CreateEventInput {
  name: string;
  locationId: string | null;
  dateOptions: string[];
  timeSlots?: TimeSlot[];
}

export function createEvent(input: CreateEventInput): EventEntity {
  const events = readEvents();
  const event: EventEntity = {
    id: crypto.randomUUID().slice(0, 8),
    name: input.name,
    locationId: input.locationId,
    dateOptions: [...input.dateOptions].sort(),
    timeSlots: input.timeSlots?.length ? input.timeSlots : [...TIME_SLOTS],
    createdAt: new Date().toISOString(),
    status: "voting",
    confirmedDate: null,
    confirmedTime: null,
  };
  events[event.id] = event;
  writeEvents(events);
  return event;
}

export function getEvent(id: string): EventEntity | undefined {
  const event = readEvents()[id];
  return event ? withDefaults(event) : undefined;
}

export function closeEventForRsvp(
  eventId: string,
  confirmedDate: string,
  confirmedTime: TimeSlot
): EventEntity | undefined {
  const events = readEvents();
  const event = events[eventId];
  if (!event) return undefined;
  const updated: EventEntity = {
    ...event,
    status: "closed",
    confirmedDate,
    confirmedTime,
  };
  events[eventId] = updated;
  writeEvents(events);
  return updated;
}

export function reopenEventVoting(eventId: string): EventEntity | undefined {
  const events = readEvents();
  const event = events[eventId];
  if (!event) return undefined;
  const updated: EventEntity = {
    ...event,
    status: "voting",
    confirmedDate: null,
    confirmedTime: null,
  };
  events[eventId] = updated;
  writeEvents(events);
  return updated;
}

export function markEventCreator(eventId: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(`${CREATOR_KEY_PREFIX}${eventId}`, "1");
}

export function isEventCreator(eventId: string): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(`${CREATOR_KEY_PREFIX}${eventId}`) === "1";
}

function readVotes(eventId: string): Vote[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(`${VOTES_KEY_PREFIX}${eventId}`);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as Vote[];
  } catch {
    return [];
  }
}

function writeVotes(eventId: string, votes: Vote[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(
    `${VOTES_KEY_PREFIX}${eventId}`,
    JSON.stringify(votes)
  );
}

export function getVotes(eventId: string): Vote[] {
  return readVotes(eventId);
}

export const EVENTS_STORAGE_KEY = EVENTS_KEY;

export function votesStorageKey(eventId: string): string {
  return `${VOTES_KEY_PREFIX}${eventId}`;
}

export function rsvpStorageKey(eventId: string): string {
  return `${RSVP_KEY_PREFIX}${eventId}`;
}

export function upsertVote(
  eventId: string,
  participantName: string,
  slots: string[]
): Vote {
  const votes = readVotes(eventId);
  const normalizedName = participantName.trim();
  const existingIndex = votes.findIndex(
    (vote) =>
      vote.participantName.toLowerCase() === normalizedName.toLowerCase()
  );
  const vote: Vote = {
    id:
      existingIndex >= 0 ? votes[existingIndex].id : crypto.randomUUID(),
    eventId,
    participantName: normalizedName,
    slots,
    createdAt:
      existingIndex >= 0
        ? votes[existingIndex].createdAt
        : new Date().toISOString(),
  };
  const updated = [...votes];
  if (existingIndex >= 0) {
    updated[existingIndex] = vote;
  } else {
    updated.push(vote);
  }
  writeVotes(eventId, updated);
  return vote;
}

export function getRememberedVoterName(eventId: string): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(`${VOTER_NAME_PREFIX}${eventId}`) ?? "";
}

export function rememberVoterName(eventId: string, name: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(`${VOTER_NAME_PREFIX}${eventId}`, name);
}

function readRsvps(eventId: string): Rsvp[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(`${RSVP_KEY_PREFIX}${eventId}`);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as Rsvp[];
  } catch {
    return [];
  }
}

function writeRsvps(eventId: string, rsvps: Rsvp[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(
    `${RSVP_KEY_PREFIX}${eventId}`,
    JSON.stringify(rsvps)
  );
}

export function getRsvps(eventId: string): Rsvp[] {
  return readRsvps(eventId);
}

export function upsertRsvp(
  eventId: string,
  participantName: string,
  status: RsvpStatus
): Rsvp {
  const rsvps = readRsvps(eventId);
  const normalizedName = participantName.trim();
  const existingIndex = rsvps.findIndex(
    (rsvp) =>
      rsvp.participantName.toLowerCase() === normalizedName.toLowerCase()
  );
  const rsvp: Rsvp = {
    id: existingIndex >= 0 ? rsvps[existingIndex].id : crypto.randomUUID(),
    eventId,
    participantName: normalizedName,
    status,
    createdAt:
      existingIndex >= 0
        ? rsvps[existingIndex].createdAt
        : new Date().toISOString(),
  };
  const updated = [...rsvps];
  if (existingIndex >= 0) {
    updated[existingIndex] = rsvp;
  } else {
    updated.push(rsvp);
  }
  writeRsvps(eventId, updated);
  return rsvp;
}
