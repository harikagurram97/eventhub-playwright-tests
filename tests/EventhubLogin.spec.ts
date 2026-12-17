import { test, expect } from "@playwright/test";
import { LoginPage } from "../pages/LoginPage";
import { BASE_URL } from "../test-data/testData";

test("Eventhub Login", async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.goto(`${BASE_URL}/login`);
  await expect(loginPage.heading).toBeVisible();
  await expect(loginPage.emailPlaceholderInput).toBeVisible();
  await expect(loginPage.signInButton).toBeVisible();
});
