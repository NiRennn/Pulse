import { preview } from "vite";
import { chromium } from "playwright";
import assert from "node:assert/strict";
const server = await preview({ preview: { host: "127.0.0.1" } });
try {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [500, 900],
    ]) {
      const page = await browser.newPage({
        viewport: { width, height },
        isMobile: true,
        hasTouch: true,
      });
      page.setDefaultTimeout(4000);
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto(server.resolvedUrls.local[0]);
      async function check(name) {
        await page.waitForTimeout(500);
        const dims = await page.evaluate(() => [
          document.documentElement.scrollWidth,
          document.documentElement.scrollHeight,
        ]);
        console.log(name, dims, errors);
        if (width === 390) await page.screenshot({ path: name + ".png" });
        assert.equal(dims[0], width);
        assert.deepEqual(errors, []);
      }
      await check("home");
      await page.getByText("Начать игру").tap();
      await check("tutorial");
      await page.waitForTimeout(1100);
      await page.getByText("Время 00:00").waitFor();
      await page.getByText("Понятно").tap();
      await check("board");
      await page.getByLabel("Провод 5", { exact: true }).tap();
      await page.waitForTimeout(1600);
      await page.getByText("Следующий уровень").tap();
      await page.getByText("Понятно").tap();
      await page.getByLabel("Пауза").tap();
      await check("pause");
      const dialog = page.getByRole("dialog");
      const time = page.getByText(/^Время /);
      const frozen = await time.innerText();
      await dialog.getByText("Настройки").tap();
      await check("pause-settings");
      await dialog.getByRole("switch").first().tap();
      await page.waitForTimeout(1100);
      assert.equal(await time.innerText(), frozen);
      await dialog.getByText("Назад").tap();
      await dialog.getByText("Продолжить").tap();
      await page.getByLabel("Пауза").tap();
      await dialog.getByText("Выйти в меню").tap();
      await page.getByText("Уровень дня").tap();
      await page.getByText("Начать", { exact: true }).tap();
      await page.getByText("Понятно").tap();
      await check("daily");
      const first = page
        .locator("button[aria-label^=Приёмник]:enabled")
        .first();
      await first.tap();
      await page.waitForTimeout(380);
      if (width === 390) await page.screenshot({ path: "rotated.png" });
      const offset = await first.evaluate((button) => {
        const line = button.querySelector("g path");
        const p = new DOMPoint(50, 50).matrixTransform(line.getScreenCTM());
        const box = button.getBoundingClientRect();
        return Math.hypot(
          p.x - box.x - box.width / 2,
          p.y - box.y - box.height / 2,
        );
      });
      assert.ok(offset < 1, "Wire offset " + offset);
      await page.reload();
      await page.getByText("Уровень дня").tap();
      await page.getByText("Продолжить", { exact: true }).tap();
      await page.getByText("Ходы 1").waitFor();
      assert.equal(await page.getByText(/Отменить|Подключено/).count(), 0);
      await page.getByText(/^Время 00:0[1-9]/).waitFor();
      await page.getByLabel("Пауза").tap();
      await dialog.getByText("Заново").tap();
      await page.getByText("Ходы 0").waitFor();
      await page.evaluate(() => {
        const p = JSON.parse(localStorage.getItem("pulse.progress"));
        for (let i = 1; i < 10; i++) p.best[i] = { moves: 70, seconds: 100 };
        p.level = 10;
        p.current = 10;
        localStorage.setItem("pulse.progress", JSON.stringify(p));
      });
      await page.reload();
      await page.getByLabel("Настройки").tap();
      await check("settings");
      await page.getByLabel("Назад").tap();
      await page.getByText("Выбор уровня").tap();
      await check("levels");
      await page.getByText("10", { exact: true }).tap();
      await check("final-board");
      assert.equal(await page.locator("section button").count(), 66);
      await page.close();
    }
  } finally {
    await browser.close();
  }
} finally {
  server.httpServer.close();
}
