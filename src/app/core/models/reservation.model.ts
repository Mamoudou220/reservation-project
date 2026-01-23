export interface Reservation {
  id: string;
  userId: string;
  restaurantId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  date: Date;
  time: string;
  duration: number; // en minutes
  numberOfGuests: number;
  status: 'pending' | 'confirmed' | 'cancelled';
  specialRequests?: string;
  tableNumber?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateReservationRequest {
  restaurantId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  date: Date;
  time: string;
  duration: number;
  numberOfGuests: number;
  specialRequests?: string;
}

export interface UpdateReservationRequest {
  date?: Date;
  time?: string;
  duration?: number;
  numberOfGuests?: number;
  status?: 'pending' | 'confirmed' | 'cancelled';
  specialRequests?: string;
  tableNumber?: number;
}

export interface AvailabilityCheck {
  restaurantId: string;
  date: Date;
  time: string;
  duration: number;
  numberOfGuests: number;
}

export interface TimeSlot {
  time: string;
  available: boolean;
  capacity: number;
  reservedTables: number;
}

export interface DayAvailability {
  date: Date;
  timeSlots: TimeSlot[];
}
