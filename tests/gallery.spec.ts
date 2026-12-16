import { expect, test } from '@playwright/test'

test.use({ reducedMotion: 'reduce' })

test('Сетка сохраняет порядок и пропорции работ при изменении ширины', async ({
  page,
}) => {
  await page.goto('/')
  const thumbnails = page.locator('#cases > button img')
  await expect(thumbnails).toHaveCount(13)
  await thumbnails.evaluateAll((images: HTMLImageElement[]) =>
    Promise.all(
      images.map((image) => {
        image.loading = 'eager'
        return image.decode()
      }),
    ),
  )

  for (const [width, rows] of [
    [1920, [3, 3, 3, 4]],
    [1440, [3, 3, 3, 3, 1]],
    [1280, [3, 2, 2, 2, 2, 2]],
    [768, [2, 1, 2, 2, 2, 2, 2]],
    [390, Array(13).fill(1)],
  ] as const) {
    await page.setViewportSize({ width, height: 900 })
    const inset = width > 960 ? 40 : 20
    await expect(async () => {
      const tiles = await thumbnails.evaluateAll((images: HTMLImageElement[]) =>
        images.map((image) => {
          const { x, y, width, height } = image.getBoundingClientRect()
          return {
            x,
            y,
            width,
            height,
            ratio: image.naturalWidth / image.naturalHeight,
            src: image.src,
          }
        }),
      )
      let index = 0
      let top = tiles[0].y
      for (const count of rows) {
        let left = inset
        const height = tiles[index].height
        for (let i = 0; i < count; i++) {
          const tile = tiles[index++]
          expect(tile.src).toMatch(
            new RegExp('/previews/web-' + index + '[.]webp$'),
          )
          expect(tile.x).toBe(left)
          expect(tile.y).toBeCloseTo(top, 0)
          expect(tile.height).toBe(height)
          expect(tile.width / tile.height).toBeCloseTo(tile.ratio, 2)
          left += tile.width + 20
        }
        const shortRow = width === 1440 && count === 1
        expect(left - 20 - inset).toBe(shortRow ? 626 : width - inset * 2)
        top += height + 20
      }
    }).toPass({ timeout: 3000 })
  }
})

test('Открытие из середины ряда, масштаб, навигация и возврат фокуса', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  const trigger = page.locator('#cases > button').nth(4)
  await trigger.click()
  const viewer = page.getByRole('dialog', { name: 'Просмотр работ' })
  const picture = viewer.getByRole('img')
  await expect(picture).toHaveAttribute('src', /\/web-5\.png$/)
  await expect(viewer.locator('figcaption')).toContainText('Valentin Yaremio')
  const originalWidth = await picture.evaluate((el) => el.clientWidth)
  await viewer.getByRole('button', { name: 'Увеличить' }).click()
  expect(await picture.evaluate((el) => el.clientWidth)).toBeCloseTo(
    2 * originalWidth,
    -1,
  )
  await viewer.getByRole('button', { name: 'Следующая работа' }).click()
  await expect(picture).toHaveAttribute('src', /\/web-6\.jpg$/)
  await expect(viewer.getByRole('button', { name: 'Увеличить' })).toBeVisible()
  await viewer.getByRole('button', { name: 'Предыдущая работа' }).click()
  await expect(picture).toHaveAttribute('src', /\/web-5\.png$/)
  await picture.click()
  await expect(viewer.getByRole('button', { name: 'Уменьшить' })).toBeVisible()
  await viewer.getByRole('button', { name: 'Уменьшить' }).click()
  await viewer.locator('.viewer-stage').click({ position: { x: 5, y: 5 } })
  await expect(viewer).toBeHidden()
  await expect(trigger).toBeFocused()
})

test.describe('Галерея на телефоне', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })

  test('Свайп меняет работу, перетаскивание при увеличении двигает изображение', async ({
    page,
  }) => {
    await page.goto('/')
    await page.locator('#cases > button').nth(4).tap()
    const viewer = page.getByRole('dialog', { name: 'Просмотр работ' })
    const picture = viewer.getByRole('img')
    const screen = await page.context().newCDPSession(page)
    async function swipeLeft() {
      await screen.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [{ x: 300, y: 420 }],
      })
      await screen.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x: 180, y: 420 }],
      })
      await screen.send('Input.dispatchTouchEvent', {
        type: 'touchEnd',
        touchPoints: [],
      })
    }
    await swipeLeft()
    await expect(picture).toHaveAttribute('src', /\/web-6\.jpg$/)
    const photo = await picture.boundingBox()
    const caption = await viewer.locator('figcaption').boundingBox()
    expect(caption!.y).toBeGreaterThanOrEqual(photo!.y + photo!.height)
    await picture.tap()
    await expect(
      viewer.getByRole('button', { name: 'Уменьшить' }),
    ).toBeVisible()
    const before = await picture.boundingBox()
    await swipeLeft()
    expect((await picture.boundingBox())!.x).toBeLessThan(before!.x)
    await expect(picture).toHaveAttribute('src', /\/web-6\.jpg$/)
    await viewer.getByRole('button', { name: 'Закрыть' }).tap()
    await expect(viewer).toBeHidden()
  })
})
