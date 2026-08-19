import type { CategoryInfo, Location } from "@/interfaces";

function mapEmbedUrl(lat: number, lng: number, zoom = 14): string {
  return `https://maps.google.com/maps?q=${lat},${lng}&z=${zoom}&output=embed`;
}

export const CATEGORIES: CategoryInfo[] = [
  {
    id: "hotel",
    label: "Hotéis",
    icon: "🏨",
    thumbnail:
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=160&q=80&auto=format&fit=crop",
  },
  {
    id: "casa-praia",
    label: "Casas de Praia",
    icon: "🏖️",
    thumbnail:
      "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=160&q=80&auto=format&fit=crop",
  },
  {
    id: "pousada",
    label: "Pousadas",
    icon: "🛏️",
    thumbnail:
      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=160&q=80&auto=format&fit=crop",
  },
  {
    id: "sitio",
    label: "Sítios",
    icon: "🌾",
    thumbnail:
      "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=160&q=80&auto=format&fit=crop",
  },
  {
    id: "chacara",
    label: "Chácaras",
    icon: "🌳",
    thumbnail:
      "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=160&q=80&auto=format&fit=crop",
  },
];

export const INITIAL_LOCATIONS: Location[] = [
  {
    id: "loc-hotel-gramado",
    name: "Hotel Serra Encantada",
    category: "hotel",
    city: "Gramado",
    state: "RS",
    address: "Av. das Hortênsias, 2415 - Gramado, RS",
    imageUrl:
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80&auto=format&fit=crop",
    mapEmbedUrl: mapEmbedUrl(-29.3788, -50.8756),
    lat: -29.3788,
    lng: -50.8756,
    capacity: 20,
    pricePerNight: 2400,
    rating: 4.7,
    description:
      "Hotel charmoso no coração da Serra Gaúcha, com lareira, spa e café colonial completo.",
  },
  {
    id: "loc-praia-maresias",
    name: "Casa de Praia Vista Mar",
    category: "casa-praia",
    city: "Maresias",
    state: "SP",
    address: "Av. Beira Mar, 890 - Maresias, São Sebastião, SP",
    imageUrl:
      "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=800&q=80&auto=format&fit=crop",
    mapEmbedUrl: mapEmbedUrl(-23.7975, -45.5744),
    lat: -23.7975,
    lng: -45.5744,
    capacity: 14,
    pricePerNight: 1800,
    rating: 4.8,
    description:
      "Casa ampla a 100m da praia, com piscina, churrasqueira e vista para o mar.",
  },
  {
    id: "loc-pousada-ilhabela",
    name: "Pousada Recanto do Mar",
    category: "pousada",
    city: "Ilhabela",
    state: "SP",
    address: "Rua da Ponta, 120 - Ilhabela, SP",
    imageUrl:
      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80&auto=format&fit=crop",
    mapEmbedUrl: mapEmbedUrl(-23.7783, -45.3581),
    lat: -23.7783,
    lng: -45.3581,
    capacity: 10,
    pricePerNight: 1200,
    rating: 4.6,
    description:
      "Pousada aconchegante cercada de mata atlântica, a poucos minutos das principais praias.",
  },
  {
    id: "loc-sitio-atibaia",
    name: "Sítio Vale Verde",
    category: "sitio",
    city: "Atibaia",
    state: "SP",
    address: "Estrada Municipal do Portão, km 3 - Atibaia, SP",
    imageUrl:
      "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&q=80&auto=format&fit=crop",
    mapEmbedUrl: mapEmbedUrl(-23.117, -46.5506),
    lat: -23.117,
    lng: -46.5506,
    capacity: 40,
    pricePerNight: 2200,
    rating: 4.5,
    description:
      "Amplo sítio com trilhas, cachoeira, campo de futebol e salão de festas coberto.",
  },
  {
    id: "loc-chacara-campinas",
    name: "Chácara Bosque Feliz",
    category: "chacara",
    city: "Campinas",
    state: "SP",
    address: "Rod. Campinas-Monte Alegre, km 8 - Campinas, SP",
    imageUrl:
      "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800&q=80&auto=format&fit=crop",
    mapEmbedUrl: mapEmbedUrl(-22.9099, -47.0626),
    lat: -22.9099,
    lng: -47.0626,
    capacity: 60,
    pricePerNight: 2800,
    rating: 4.4,
    description:
      "Chácara com piscina grande, quadra poliesportiva e área gourmet para eventos em grupo.",
  },
  {
    id: "loc-hotel-campos-jordao",
    name: "Hotel Refúgio das Montanhas",
    category: "hotel",
    city: "Campos do Jordão",
    state: "SP",
    address: "Av. Dr. Januário Miraglia, 300 - Campos do Jordão, SP",
    imageUrl:
      "https://images.unsplash.com/photo-1602343168117-bb8ffe3e2e9f?w=800&q=80&auto=format&fit=crop",
    mapEmbedUrl: mapEmbedUrl(-22.7394, -45.5914),
    lat: -22.7394,
    lng: -45.5914,
    capacity: 16,
    pricePerNight: 2100,
    rating: 4.6,
    description:
      "Hotel de montanha com fondue, lareira e trilhas nos arredores da Serra da Mantiqueira.",
  },
];
