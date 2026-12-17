import { APIRequestContext, APIResponse } from "@playwright/test";
import { CreateBookingRequest, User } from "../test-data/types";

// API object: keeps the endpoints in one place, the same way page objects keep locators.
export class EventHubApi {
  private readonly request: APIRequestContext;
  private readonly apiUrl: string;
  private authHeaders: Record<string, string> = {};

  constructor(requestContext: APIRequestContext, apiUrl: string) {
    this.request = requestContext;
    this.apiUrl = apiUrl;
  }

  setToken(token: string): void {
    this.authHeaders = { Authorization: `Bearer ${token}` };
  }

  async login(payload: User): Promise<APIResponse> {
    return this.request.post(`${this.apiUrl}/auth/login`, { data: payload });
  }

  async getEvents(): Promise<APIResponse> {
    return this.request.get(`${this.apiUrl}/events`, {
      headers: this.authHeaders,
    });
  }

  async createBooking(bookingData: CreateBookingRequest): Promise<APIResponse> {
    return this.request.post(`${this.apiUrl}/bookings`, {
      headers: this.authHeaders,
      data: bookingData,
    });
  }

  async getBookingByRef(bookingRef: string): Promise<APIResponse> {
    return this.request.get(`${this.apiUrl}/bookings/ref/${bookingRef}`, {
      headers: this.authHeaders,
    });
  }

  async deleteBooking(bookingId: number): Promise<APIResponse> {
    return this.request.delete(`${this.apiUrl}/bookings/${bookingId}`, {
      headers: this.authHeaders,
    });
  }

  // Cleanup helper: deletes a booking by its reference, ignoring ones already gone.
  async deleteBookingByRef(bookingRef: string): Promise<void> {
    const response = await this.getBookingByRef(bookingRef);
    if (!response.ok()) return;
    const booking: { id: number } = (await response.json()).data;
    await this.deleteBooking(booking.id);
  }
}
