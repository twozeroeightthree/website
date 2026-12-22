import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/diaspora/");
});

test("shows the map, clustered locations and item image popup", async ({ page }) => {
  const map = page.getByRole("region", { name: "Interactive map of Diaspora item locations" });
  await expect(map.locator(".leaflet-container")).toBeVisible();
  await expect(map.locator(".diaspora-map-cluster")).toContainText("3");

  const items = page.locator(".diaspora-item-list");
  await items.locator("summary").click();
  await expect(items.getByRole("link")).toHaveCount(3);
  await items.locator('[data-map-item-number="1"]').click();

  const popup = page.locator(".leaflet-popup-content");
  await expect(popup).toContainText("001 / 214");
  await expect(popup).toContainText("Edinburgh, Scotland");
  await expect(popup.locator("img")).toHaveAttribute(
    "alt",
    "Placeholder image for Diaspora item 001 in Edinburgh, Scotland",
  );

  await popup.locator("a[data-lightbox]").click();
  const dialog = page.getByRole("dialog", { name: "Image viewer" });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator("img")).toHaveAttribute(
    "alt",
    "Placeholder image for Diaspora item 001 in Edinburgh, Scotland",
  );
});

test("supports bounded mouse-wheel zoom and dragging", async ({ page }) => {
  const map = page.getByRole("region", { name: "Interactive map of Diaspora item locations" });
  await expect(map.locator(".leaflet-container")).toBeVisible();

  const box = await map.locator(".leaflet-container").boundingBox();
  expect(box).not.toBeNull();
  const pane = map.locator(".leaflet-map-pane");
  const initialPane = await pane.evaluate((element) => getComputedStyle(element).transform);
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await page.mouse.down();
  await page.mouse.move(box!.x + box!.width + 500, box!.y - 500, { steps: 10 });
  await page.mouse.up();
  await expect
    .poll(() => pane.evaluate((element) => getComputedStyle(element).transform))
    .toBe(initialPane);
  await expect(map.locator(".leaflet-image-layer")).toHaveCount(1);
  await expect(page.locator(".leaflet-control-zoom-out")).toHaveClass(/leaflet-disabled/);

  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await page.mouse.wheel(0, -500);
  await expect(page.locator(".leaflet-control-zoom-out")).not.toHaveClass(/leaflet-disabled/);

  await expect(map.locator(".leaflet-image-layer")).toHaveCount(1);
});
