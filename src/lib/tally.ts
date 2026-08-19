import type { EventEntity, SlotTally, Vote } from "@/interfaces";

export function slotKey(date: string, time: string): string {
  return `${date}__${time}`;
}

export function computeTallies(event: EventEntity, votes: Vote[]): SlotTally[] {
  const tallies: SlotTally[] = [];
  for (const date of event.dateOptions) {
    for (const time of event.timeSlots) {
      const key = slotKey(date, time);
      const voters = votes
        .filter((vote) => vote.slots.includes(key))
        .map((vote) => vote.participantName);
      tallies.push({ key, date, time, count: voters.length, voters });
    }
  }
  return tallies;
}

export function findBestSlots(tallies: SlotTally[]): SlotTally[] {
  const max = Math.max(0, ...tallies.map((t) => t.count));
  if (max === 0) return [];
  return tallies.filter((t) => t.count === max);
}
