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
    const decorations = page.locator('.services .decoration')
    await expect(decorations).toHaveCount(3)
    for (const tile of await decorations.all()) await expect(tile).toBeVisible()
    await expect(decorations.nth(1).locator('img')).toHaveAttribute(
      'src',
      /chart[.]svg$/,
    )
    await expect(page.locator('.gallery dialog img')).toHaveCount(0)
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
      if (label === 'Презентации') {
        const offer = page.locator('.presentation-offer')
        await expect(offer).toHaveCSS('background-color', 'rgb(32, 32, 32)')
        await expect(offer.locator('strong')).toHaveCSS(
          'font-size',
          width === 390 ? '18px' : '25px',
        )
        const [first, second] = await offer
          .locator('p')
          .evaluateAll((items) =>
            items.map((item) => item.getBoundingClientRect().top),
          )
        expect(first === second).toBe(width === 1440)
      }
      // Check the actual line boxes, including emergency breaks in narrow cards.
      const dangling = await page.locator('body').evaluate((body) => {
        const words =
          /(?<![\p{L}-])(?:в|во|к|ко|на|под|от|до|за|о|об|по|с|со|из|из‑за|для|у|при|без|после|над|и|а|или)\s+\S/giu
        const nodes = document.createTreeWalker(body, NodeFilter.SHOW_TEXT)
        const range = document.createRange()
        const broken = []
        while (nodes.nextNode()) {
          const node = nodes.currentNode
          for (const match of node.textContent!.matchAll(words)) {
            range.setStart(node, match.index)
            range.setEnd(node, match.index + match[0].length)
            const lines = Array.from(range.getClientRects(), (rect) => rect.top)
            if (new Set(lines).size > 1) broken.push(node.textContent)
          }
        }
        return broken
      })
      expect(dangling).toEqual([])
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
      await expect(viewer.getByRole('img')).toHaveAttribute(
        'alt',
        new RegExp('проект ' + count + '$'),
      )
      await viewer
        .getByRole('img')
        .evaluate((image: HTMLImageElement) => image.decode())
      await page.keyboard.press('ArrowRight')
      await expect(viewer.getByRole('img')).toHaveAttribute('alt', /проект 1$/)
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
  const card = page.locator('.metrics strong').first()
  await expect(card).toHaveCSS('opacity', '0')
  await card.scrollIntoViewIfNeeded()
  await expect(card).toHaveCSS('opacity', '1')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.reload()
  await expect(title).toHaveCSS('animation-name', 'none')
  await expect(page.locator('.intro-counter')).toBeHidden()
  await expect(card).toHaveCSS('opacity', '1')
})

test('О компании — логотип и описание видны до появления карточек', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await page.goto('/')
  const intro = page.locator('#about .intro')
  await expect(intro).toHaveText(/^Это команда опытных разработчиков/)
  await expect(intro).toHaveCSS('font-size', '18px')
  await expect(page.locator('.company-logo')).toHaveCSS('opacity', '1')
  const arrow = page.locator('.team-link img')
  await expect(arrow).toHaveCSS('width', '48px')
  await expect(arrow).toHaveCSS('opacity', '1')
  const button = page.locator('.team-link .button')
  await expect(button).toHaveCSS('width', '178px')
  await expect(button).toHaveCSS('height', '35px')
  await page.evaluate(() => window.scrollTo({ top: 310, behavior: 'instant' }))
  await expect(page.locator('.mobile-design')).toHaveClass(/reveal-active/)
  await expect(page.locator('.mobile-design span')).toHaveClass(
    /reveal-pending/,
  )
  await expect(button).toHaveCSS('animation-delay', '0.6s')
  await expect(button).toHaveCSS(
    'animation-timing-function',
    'cubic-bezier(0.19, 1, 0.22, 1)',
  )
  await page.setViewportSize({ width: 390, height: 800 })
  await expect(intro).toHaveCSS('font-size', '12px')
  await expect(button).toHaveCSS('height', '40px')
})
