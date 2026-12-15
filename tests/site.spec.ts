import { test, expect } from '@playwright/test'

for (const width of [390, 1440]) {
  test('Страница и сценарии при ширине ' + width, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('response', (response) => {
      if (response.status() >= 400) errors.push(response.url())
    })
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text())
    })
    await page.setViewportSize({ width, height: 850 })
    await page.goto('/')
    await expect(page.locator('h1')).toBeVisible()
    expect(
      await page.evaluate(async () => {
        const faces = await document.fonts.load(
          '600 20px "Inter Variable"',
          'Сайт Design',
        )
        return faces.length
      }),
    ).toBe(2)
    expect(
      await page.evaluate(() =>
        Array.from(
          document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'),
        ).every((link) => document.querySelector(link.hash)),
      ),
    ).toBeTruthy()
    await expect(page.locator('.gallery dialog img')).toHaveCount(0)
    for (const [label, count] of [
      ['Код', 16],
      ['Tilda', 16],
      ['Графический дизайн', 6],
      ['Презентации', 8],
      ['Каналы соцсетей', 6],
      ['Маркетплейсы', 6],
    ] as const) {
      await page.getByRole('button', { name: label, exact: true }).click()
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width)
      const previews = page.locator('.gallery > button img')
      await expect(previews).toHaveCount(count)
      await previews.evaluateAll((images: HTMLImageElement[]) =>
        Promise.all(
          images.map((image) => {
            image.loading = 'eager'
            return image.decode()
          }),
        ),
      )
      const first = page.locator('.gallery > button').first()
      await first.click()
      const viewer = page.getByRole('dialog', { name: 'Просмотр работ' })
      await expect(viewer).toBeVisible()
      await page.keyboard.press('ArrowLeft')
      await expect(viewer.locator('img')).toHaveAttribute(
        'alt',
        new RegExp('проект ' + count + '$'),
      )
      await viewer
        .locator('img')
        .evaluate((image: HTMLImageElement) => image.decode())
      await page.keyboard.press('ArrowRight')
      await expect(viewer.locator('img')).toHaveAttribute('alt', /проект 1$/)
      await page.keyboard.press('Escape')
      await expect(first).toBeFocused()
      await page.locator('.plans button').first().click()
      const contacts = page.getByRole('dialog', { name: 'Связаться с нами' })
      await expect(contacts.locator('a')).toHaveCount(6)
      await contacts.getByRole('button', { name: 'Закрыть' }).click()
      await expect(contacts).toBeHidden()
    }
    for (const button of await page.locator('.faq button').all()) {
      await button.click()
      await expect(page.locator('.faq h3')).toHaveText(await button.innerText())
      await expect(page.locator('.faq article p')).not.toBeEmpty()
    }
    expect(errors).toEqual([])
  })
}
