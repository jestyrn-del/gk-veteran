import { test, expect } from '@playwright/test'

for (const width of [390, 1440]) {
  test('Страница и сценарии при ширине ' + width, async ({ page }) => {
    const errors: string[] = []
    await page.route('**/*', (route) => {
      const url = new URL(route.request().url())
      if (url.hostname === '127.0.0.1') return route.continue()
      errors.push(url.href)
      return route.abort()
    })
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
    await expect(page.locator('.gallery dialog > img')).toHaveCount(0)
    for (const [label, count] of [
      ['Код', 13],
      ['Tilda', 13],
      ['Графический дизайн', 3],
      ['Презентации', 4],
      ['Каналы соцсетей', 3],
      ['Маркетплейсы', 3],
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
            return image.decode().then(() => {
              const canvas = document.createElement('canvas')
              canvas.width = canvas.height = 32
              const context = canvas.getContext('2d')!
              context.drawImage(image, 0, 0, 32, 32)
              if (
                !context
                  .getImageData(0, 0, 32, 32)
                  .data.some((v, i) => i % 4 === 3 && v > 0)
              ) {
                throw new Error('Пустое изображение ' + image.src)
              }
            })
          }),
        ),
      )
      const first = page.locator('.gallery > button').first()
      await first.scrollIntoViewIfNeeded()
      await expect(first).toHaveCSS('opacity', '1')
      await first.click()
      const viewer = page.getByRole('dialog', { name: 'Просмотр работ' })
      await expect(viewer).toBeVisible()
      await page.keyboard.press('ArrowLeft')
      await expect(viewer.locator(':scope > img')).toHaveAttribute(
        'alt',
        new RegExp('проект ' + count + '$'),
      )
      await viewer
        .locator(':scope > img')
        .evaluate((image: HTMLImageElement) => image.decode())
      await page.keyboard.press('ArrowRight')
      await expect(viewer.locator(':scope > img')).toHaveAttribute(
        'alt',
        /проект 1$/,
      )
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

test('Анимации первого экрана и появление блоков при прокрутке', async ({
  page,
}) => {
  await page.goto('/')
  const title = page.locator('h1')
  await expect(title).toHaveCSS('animation-name', 'enter')
  await expect(page.locator('.intro-counter span')).toHaveCount(3)
  await expect(title).toHaveCSS('opacity', '1', { timeout: 6000 })
  const card = page.locator('.metrics > div').first()
  await expect(card).toHaveCSS('opacity', '0')
  await card.scrollIntoViewIfNeeded()
  await expect(card).toHaveCSS('opacity', '1')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.reload()
  await expect(title).toHaveCSS('animation-name', 'none')
  await expect(page.locator('.intro-counter')).toBeHidden()
  await expect(card).toHaveCSS('opacity', '1')
})
