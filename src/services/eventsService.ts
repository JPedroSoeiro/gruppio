import type { EventEntity, TimeSlot, Vote } from "@/interfaces";
import { TIME_SLOTS } from "@/interfaces";

const EVENTS_KEY = "gruppio:events";
const VOTES_KEY_PREFIX = "gruppio:votes:";
const VOTER_NAME_PREFIX = "gruppio:voter-name:";

function readEvents(): Record<string, EventEntity> {
  if (typeof window === "undefined") return {};
  const raw = window.localStorage.getItem(EVENTS_KEY);
  if (!raw) return {};
  try {
    return JSON.parse(raw) as Record<string, EventEntity>;
  } catch {
    return {};
  }
}

function writeEvents(events: Record<string, EventEntity>) {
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
  };
  events[event.id] = event;
  writeEvents(events);
  return event;
}

export function getEvent(id: string): EventEntity | undefined {
  return readEvents()[id];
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
