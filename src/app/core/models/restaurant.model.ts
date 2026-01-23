export interface Restaurant {
  id?: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  description: string;
  capacity: number;
  numberOfTables: number;
  isActive: boolean;
  openingHours: {
    monday: { open: string; close: string; closed: boolean };
    tuesday: { open: string; close: string; closed: boolean };
    wednesday: { open: string; close: string; closed: boolean };
    thursday: { open: string; close: string; closed: boolean };
    friday: { open: string; close: string; closed: boolean };
    saturday: { open: string; close: string; closed: boolean };
    sunday: { open: string; close: string; closed: boolean };
  };
  timeSlots: {
    duration: number; // durée en minutes (ex: 120 pour 2h)
    interval: number; // intervalle entre créneaux en minutes (ex: 30)
    maxReservationsPerSlot: number; // nombre max de réservations par créneau
  };
  imageUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateRestaurantRequest {
  name: string;
  address: string;
  phone: string;
  email: string;
  description: string;
  capacity: number;
  numberOfTables: number;
  openingHours: Restaurant['openingHours'];
  timeSlots: Restaurant['timeSlots'];
  imageUrl?: string;
}

export interface TimeSlot {
  time: string; // format HH:mm
  available: boolean;
  reservedCount: number;
  maxCapacity: number;
}
