import { expect, test } from "@playwright/test";

test("officer dashboard requires sign-in", async ({ page }) => {
  await page.goto("/dashboard");

  await expect(
    page.getByRole("heading", { name: "Sign in required" }),
  ).toBeVisible();
  await expect(
    page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("link", { name: "Sign In" }),
  ).toHaveAttribute("href", "/login");
});

test("club member management requires sign-in", async ({ page }) => {
  await page.goto("/clubs/507f1f77bcf86cd799439011/members");

  await expect(
    page.getByRole("heading", { name: "Sign in required" }),
  ).toBeVisible();
});
