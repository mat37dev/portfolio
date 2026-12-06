import { test, expect } from '@playwright/test';

// Le bouton « Rejouer l'intro » apparaît à l'endroit exact du bouton « Passer
// l'intro » (centré en bas). Le geste qui passe l'intro ne doit pas le
// déclencher dans la foulée, ni un second tap/clic fait juste après.

test.setTimeout(60000);

const replayRestarted = (page) => page.evaluate(() => document.documentElement.classList.contains('bi-live'));

test("passer l'intro au clic/tap ne relance pas l'intro", async ({ page }, info) => {
  await page.goto('/?intro=debug&seed=1');
  await expect(page.locator('html')).toHaveClass(/bi-live/, { timeout: 10000 });
  await page.waitForTimeout(800);
  const vp = page.viewportSize();
  const mobile = info.project.name === 'mobile';
  // Mobile : on tape en bas au centre, là où « Rejouer l'intro » va apparaître.
  // Desktop : on clique sur le texte « Passer l'intro » (partie gauche du
  // bouton), la zone qu'il partage avec « Rejouer l'intro ».
  let x = vp.width / 2;
  let y = vp.height - 34;
  if (!mobile) {
    const b = await page.locator('.bi-hud [data-r="skip"]').boundingBox();
    x = b.x + 40;
    y = b.y + b.height / 2;
  }
  // Le geste qui passe l'intro, puis un second enchaîné (double tap, double clic).
  if (mobile) {
    await page.touchscreen.tap(x, y);
    await page.touchscreen.tap(x, y);
  } else {
    await page.mouse.dblclick(x, y);
  }

  const replay = page.locator('.bi-replay');
  await expect(replay).toBeAttached();
  await page.waitForTimeout(300);
  expect(await replayRestarted(page)).toBe(false);
  // Puis le bouton s'affiche et redevient cliquable.
  await expect(replay).not.toHaveClass(/bi-arming/, { timeout: 5000 });
  expect(await replayRestarted(page)).toBe(false);
});

test("le bouton « Rejouer l'intro » reste utilisable une fois affiché", async ({ page }) => {
  await page.goto('/?intro=debug&seed=1');
  await expect(page.locator('html')).toHaveClass(/bi-live/, { timeout: 10000 });
  await page.keyboard.press('Escape');
  const replay = page.locator('.bi-replay');
  await expect(replay).toBeVisible();
  await page.waitForTimeout(1500);
  await replay.click();
  await expect(page.locator('html')).toHaveClass(/bi-live/, { timeout: 5000 });
});
