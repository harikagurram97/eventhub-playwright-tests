// Shapes of the data used across tests, page objects and API helpers.

export interface User {
  email: string;
  password: string;
}

export interface EventItem {
  id: number;
  title: string;
  category: string;
  eventDate: string;
  venue: string;
  city: string;
  price: string;
  totalSeats: number;
  availableSeats: number;
  imageUrl: string | null;
  isStatic: boolean;
}

export interface Pagination {
  page: number;
  totalPages: number;
  total: number;
  limit: number;
}

export interface EventsResponse {
  success?: boolean;
  data: EventItem[];
  pagination: Pagination;
}

export interface CreateBookingRequest {
  eventId: number;
  quantity: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
}

export interface Booking {
  id: number;
  bookingRef: string;
  quantity: number;
  totalPrice: number | string;
  customerEmail: string;
  event: { title: string };
}

// What the confirmation page shows after a booking is made.
export interface BookingSummary {
  eventTitle: string;
  bookingRef: string;
  ticketCount: string | null;
  totalText: string | null;
  customerEmail: string;
}
