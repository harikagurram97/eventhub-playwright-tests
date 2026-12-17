import { test, expect, request, APIRequestContext } from "@playwright/test";
import { EventHubApi } from "../api/EventHubApi";
import { MyBookingsPage } from "../pages/MyBookingsPage";
import { BookingDetailsPage } from "../pages/BookingDetailsPage";
import { BASE_URL, API_URL, validUser } from "../test-data/testData";
import { Booking, EventItem } from "../test-data/types";

let api: APIRequestContext;
let eventHubApi: EventHubApi;
let createdRef: string | undefined;

test.afterEach(async () => {
  if (createdRef) await eventHubApi.deleteBookingByRef(createdRef);
  createdRef = undefined;
  await api?.dispose();
});

test("Booking Reference API UI Cancel Cleanup", async ({ page }) => {
  api = await request.newContext();
  eventHubApi = new EventHubApi(api, API_URL);
  const myBookingsPage = new MyBookingsPage(page);
  const bookingDetailsPage = new BookingDetailsPage(page);

  const loginResponse = await eventHubApi.login(validUser);
  expect(loginResponse.ok()).toBeTruthy();

  const loginResponseJson: { token: string } = await loginResponse.json();
  const token = loginResponseJson.token;
  eventHubApi.setToken(token);

  const eventsResponse = await eventHubApi.getEvents();
  expect(eventsResponse.ok()).toBeTruthy();

  const eventsJson: { data: EventItem[] } = await eventsResponse.json();
  const events = eventsJson.data;
  expect(events.length).toBeGreaterThan(0);

  const isBookable = (e: EventItem) =>
    new Date(e.eventDate) > new Date() && e.availableSeats >= 2;
  const selectedEvent =
    events.find((e) => e.isStatic && isBookable(e)) ?? events.find(isBookable);
  // A real check instead of a non-null assertion (!): it fails with a clear
  // message and narrows the type to EventItem for the rest of the test.
  if (!selectedEvent) {
    throw new Error("No future event with at least 2 free seats was found");
  }
  const event: EventItem = selectedEvent;
  const eventId = event.id;
  const eventTitle = event.title;
  const eventCategory = event.category;
  const eventCity = event.city;
  const eventPrice = Number(event.price);
  const total = eventPrice * 2;

  const createBooking = await eventHubApi.createBooking({
    eventId: eventId,
    quantity: 2,
    customerName: "Test User",
    customerEmail: "test.user@example.com",
    customerPhone: "9876543210",
  });
  expect(createBooking.ok()).toBeTruthy();
  const booking: Booking = (await createBooking.json()).data;

  expect(booking.id).toBeTruthy();
  expect(booking.bookingRef).toBeTruthy();
  const bookingId = booking.id;
  const ref = booking.bookingRef;
  createdRef = ref;

  const found: Booking = (await (await eventHubApi.getBookingByRef(ref)).json())
    .data;
  expect(found.id).toBe(bookingId);
  expect(found.bookingRef).toBe(ref);
  expect(found.quantity).toBe(2);
  expect(Number(found.totalPrice)).toBe(total);

  await myBookingsPage.injectAuthToken(token);
  await myBookingsPage.goto(`${BASE_URL}/bookings`);
  await expect(myBookingsPage.heading).toBeVisible();
  const card = myBookingsPage.getBookingCard(ref);

  await expect(card).toContainText(eventTitle);
  await expect(card).toContainText("2");
  await expect(card).toContainText(String(total));

  await myBookingsPage.viewDetailsText(card).click();
  await expect(page).toHaveURL(new RegExp(`/bookings/${bookingId}`));
  for (const text of [
    ref,
    eventTitle,
    eventCategory,
    eventCity,
    String(total),
    "test.user@example.com",
  ]) {
    await expect(bookingDetailsPage.body).toContainText(text);
  }

  const del = await eventHubApi.deleteBooking(bookingId);
  expect(del.ok()).toBeTruthy();

  const after = await eventHubApi.getBookingByRef(ref);
  expect(after.status()).toBe(404);
  createdRef = undefined;

  await myBookingsPage.goto(`${BASE_URL}/bookings`);
  await expect(myBookingsPage.heading).toBeVisible();
  await expect(myBookingsPage.textLocator(ref)).toHaveCount(0);
});
