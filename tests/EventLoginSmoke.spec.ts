import { test, expect } from "@playwright/test";
import { LoginPage } from "../pages/LoginPage";
import { BASE_URL } from "../test-data/testData";

test("Login Page Smoke Test", async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.goto(`${BASE_URL}/login`);
  await expect(loginPage.passwordInput).toBeVisible();
  await expect(page).toHaveURL(/\/login/);
  await expect(loginPage.heading).toBeVisible();
});
