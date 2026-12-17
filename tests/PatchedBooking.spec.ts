import { test, expect, request, APIRequestContext } from "@playwright/test";
import { EventHubApi } from "../api/EventHubApi";
import { LoginPage } from "../pages/LoginPage";
import { MyBookingsPage } from "../pages/MyBookingsPage";
import { BookingDetailsPage } from "../pages/BookingDetailsPage";
import { NavBar } from "../pages/components/NavBar";
import { API_URL, BASE_URL, validUser } from "../test-data/testData";
import { Booking, EventItem } from "../test-data/types";

let api: APIRequestContext;
let eventHubApi: EventHubApi;
let seededBookings: Booking[] = [];

test.beforeEach(async () => {
  api = await request.newContext();
  eventHubApi = new EventHubApi(api, API_URL);
  const login = await eventHubApi.login(validUser);
  expect(login.ok()).toBeTruthy();
  eventHubApi.setToken((await login.json()).token);

  const events: EventItem[] = (await (await eventHubApi.getEvents()).json())
    .data;
  const event =
    events.find((e) => e.isStatic && e.availableSeats >= 2) ?? events[0];
  for (let i = 0; i < 2; i++) {
    const created = await eventHubApi.createBooking({
      eventId: event.id,
      quantity: 1,
      customerName: "Patch Test",
      customerEmail: validUser.email,
      customerPhone: "9876543210",
    });
    expect(created.ok()).toBeTruthy();
    seededBookings.push((await created.json()).data);
  }
});

test.afterEach(async () => {
  for (const booking of seededBookings) {
    await eventHubApi.deleteBooking(booking.id);
  }
  seededBookings = [];
  await api.dispose();
});

test("patched Bookings Summary and Data Reconciliation", async ({ page }) => {
  const loginPage = new LoginPage(page);
  const myBookingsPage = new MyBookingsPage(page);
  const bookingDetailsPage = new BookingDetailsPage(page);
  const navBar = new NavBar(page);

  // Patch one of the bookings this test created.
  const bookingId = seededBookings[0].id;
  const oldRef = seededBookings[0].bookingRef;
  const oldEmail = seededBookings[0].customerEmail;

  await loginPage.goto(`${BASE_URL}/login`);
  await loginPage.loginUsingIds(validUser.email, validUser.password);
  await expect(navBar.bookingsLinkById).toBeVisible();

  // Route handlers stay in the test they share variables with it.
  await page.route("**/api/bookings**", async (route) => {
    const response = await route.fetch();
    const body: { data: Booking[] | Booking } = await response.json();

    if (!Array.isArray(body.data)) {
      return route.fulfill({ response, json: body });
    }

    const booking = body.data.find((b) => b.id === bookingId);
    if (booking) {
      booking.bookingRef = "REF-71288";
      booking.event.title = "world Tech Summit Hyderabad";
      booking.quantity = 3;
      booking.totalPrice = 4000;
    }

    await route.fulfill({ response, json: body });
  });

  await navBar.goToBookingsUsingId();
  await expect(myBookingsPage.heading).toBeVisible();

  await expect(myBookingsPage.bookingCards.nth(1)).toBeVisible();

  const card = myBookingsPage.getBookingCard("REF-71288");
  await expect(card).toContainText("world Tech Summit Hyderabad");
  await expect(card).toContainText("3 tickets");
  await expect(card).toContainText("$4,000");

  await expect(myBookingsPage.textLocator(oldRef, { exact: true })).toHaveCount(
    0,
  );
  const otherCard = myBookingsPage.getBookingCardsWithout("REF-71288").first();
  await expect(otherCard).not.toContainText("world Tech Summit Hyderabad");

  let realEmail = "";
  await page.route(`**/api/bookings/${bookingId}*`, async (route) => {
    const response = await route.fetch();
    const body: { data: Booking } = await response.json();

    realEmail = body.data.customerEmail;
    body.data.bookingRef = "REF-71288";
    body.data.event.title = "world Tech Summit Hyderabad";
    body.data.quantity = 3;
    body.data.totalPrice = 4000;

    await route.fulfill({ response, json: body });
  });

  await myBookingsPage.viewDetailsButton(card).click();
  await expect(page).toHaveURL(`${BASE_URL}/bookings/${bookingId}`);

  await expect(bookingDetailsPage.mainNav).toContainText("REF-71288");
  await expect(bookingDetailsPage.mainTitle).toHaveText(
    "world Tech Summit Hyderabad",
  );

  await expect(bookingDetailsPage.valueNextToLabel("Tickets")).toHaveText("3");
  await expect(bookingDetailsPage.valueNextToLabel("Total Paid")).toHaveText(
    "$4,000",
  );

  await expect(bookingDetailsPage.main).toContainText(realEmail);
  expect(realEmail).toBe(oldEmail);

  await navBar.goToBookingsUsingId();
  const cardAgain = myBookingsPage.getBookingCard("REF-71288");
  await expect(cardAgain).toContainText("$4,000");
});
