export type Category =
  | "hotel"
  | "casa-praia"
  | "pousada"
  | "sitio"
  | "chacara";

export interface CategoryInfo {
  id: Category;
  label: string;
  icon: string;
  thumbnail: string;
}

export interface Location {
  id: string;
  name: string;
  category: Category;
  city: string;
  state: string;
  address: string;
  imageUrl: string;
  mapEmbedUrl: string;
  lat: number;
  lng: number;
  capacity: number;
  pricePerNight: number;
  rating: number;
  description: string;
}

export type LocationInput = Omit<Location, "id">;

export const TIME_SLOTS = ["Manhã", "Tarde", "Noite"] as const;
export type TimeSlot = (typeof TIME_SLOTS)[number];

export type EventStatus = "voting" | "closed";

export interface EventEntity {
  id: string;
  name: string;
  locationId: string | null;
  dateOptions: string[];
  timeSlots: TimeSlot[];
  createdAt: string;
  status: EventStatus;
  confirmedDate: string | null;
  confirmedTime: TimeSlot | null;
}

export interface Vote {
  id: string;
  eventId: string;
  participantName: string;
  slots: string[];
  createdAt: string;
}

export type RsvpStatus = "vou" | "nao-vou" | "indeciso";

export interface Rsvp {
  id: string;
  eventId: string;
  participantName: string;
  status: RsvpStatus;
  createdAt: string;
}

export interface FilterState {
  categories: Category[];
  city: string | null;
  minPrice: number;
  maxPrice: number;
  minCapacity: number;
  minRating: number;
}

export interface SlotTally {
  key: string;
  date: string;
  time: TimeSlot;
  count: number;
  voters: string[];
}

export type PaymentStatus = "pendente" | "pago";
export type PaymentPhase = "entrada" | "saldo";

export interface ParticipantQuota {
  id: string;
  eventId: string;
  participantName: string;
  isCustom: boolean;
  customTotalAmount: number | null;
  totalAmount: number;
  entradaAmount: number;
  saldoAmount: number;
  entradaStatus: PaymentStatus;
  saldoStatus: PaymentStatus;
}

export interface PaymentSummary {
  totalCost: number;
  entradaTotal: number;
  saldoTotal: number;
  entradaArrecadada: number;
  saldoArrecadada: number;
  entradaPercent: number;
  saldoPercent: number;
  participantsCount: number;
  pendentesEntrada: number;
  pendentesSaldo: number;
  customOverBudget: boolean;
}
