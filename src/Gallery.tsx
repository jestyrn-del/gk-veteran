import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from 'react'
import { assetUrl } from './assetUrl'
import { galleryGap, layoutGallery, type GalleryImage } from './galleryLayout'
import { useReveal } from './useReveal'
import './gallery.css'

type GalleryProps = {
  images: GalleryImage[]
  label: string
}

function previewUrl(src: string) {
  return assetUrl('previews' + src.replace(/\.[^.]+$/, '.webp'))
}

function imageLabel(image: GalleryImage, label: string, index: number) {
  return `${image.title || label} — проект ${index + 1}`
}

export default function Gallery({ images, label }: GalleryProps) {
  const gallery = useReveal<HTMLDivElement>(':scope > button')
  const [width, setWidth] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)

  useLayoutEffect(() => {
    const grid = gallery.current!
    const measure = () =>
      setWidth(Math.floor(grid.getBoundingClientRect().width))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(grid)
    return () => observer.disconnect()
  }, [gallery])

  const layout = layoutGallery(images, width)

  return (
    <div
      ref={gallery}
      id="cases"
      className="gallery"
      style={{ gap: galleryGap }}
    >
      {images.map((image, index) => {
        const { width, height, column } = layout[index]
        return (
          <button
            key={image.src}
            aria-haspopup="dialog"
            style={{ width, height, '--column': column } as CSSProperties}
            onClick={() => setSelected(index)}
          >
            <img
              src={previewUrl(image.src)}
              loading="lazy"
              alt={imageLabel(image, label, index)}
            />
          </button>
        )
      })}
      {selected !== null && (
        <ImageViewer
          images={images}
          label={label}
          initialIndex={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  )
}

type ViewerProps = GalleryProps & {
  initialIndex: number
  onClose: () => void
}

function ImageViewer({ images, label, initialIndex, onClose }: ViewerProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const gesture = useRef<{
    x: number
    y: number
    left: number
    top: number
    background: boolean
  } | null>(null)
  const [index, setIndex] = useState(initialIndex)
  const [zoomed, setZoomed] = useState(false)
  const image = images[index]
  const scale = zoomed ? 200 : 100

  useLayoutEffect(() => {
    dialog.current?.showModal()

    // Native scrolling can swallow the first tap on a control after a swipe.
    const frame = stage.current!
    function preventNativeScroll(event: TouchEvent) {
      if (event.cancelable && event.touches.length === 1) event.preventDefault()
    }
    frame.addEventListener('touchmove', preventNativeScroll, { passive: false })
    return () => frame.removeEventListener('touchmove', preventNativeScroll)
  }, [])

  useLayoutEffect(() => {
    const frame = stage.current!
    frame.scrollLeft = (frame.scrollWidth - frame.clientWidth) / 2
    frame.scrollTop = (frame.scrollHeight - frame.clientHeight) / 2
  }, [zoomed])

  function move(step: number) {
    setZoomed(false)
    setIndex((current) => (current + step + images.length) % images.length)
  }

  function startGesture(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return
    const frame = event.currentTarget
    frame.setPointerCapture(event.pointerId)
    gesture.current = {
      x: event.clientX,
      y: event.clientY,
      left: frame.scrollLeft,
      top: frame.scrollTop,
      background: event.target === frame,
    }
  }

  function pan(event: PointerEvent<HTMLDivElement>) {
    const start = gesture.current
    if (!zoomed || !start || !event.isPrimary) return
    event.currentTarget.scrollLeft = start.left + start.x - event.clientX
    event.currentTarget.scrollTop = start.top + start.y - event.clientY
  }

  function finishGesture(event: PointerEvent<HTMLDivElement>) {
    const start = gesture.current
    if (!start || !event.isPrimary) return
    gesture.current = null
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (!zoomed && Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy)) {
      move(dx < 0 ? 1 : -1)
    } else if (Math.hypot(dx, dy) < 6) {
      if (start.background) dialog.current?.close()
      else setZoomed(!zoomed)
    }
  }

  return (
    <dialog
      className="image-viewer"
      ref={dialog}
      aria-label="Просмотр работ"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close()
      }}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          event.preventDefault()
          move(event.key === 'ArrowRight' ? 1 : -1)
        }
      }}
    >
      <div
        ref={stage}
        className="viewer-stage"
        data-zoomed={zoomed}
        aria-live="polite"
        onPointerDown={startGesture}
        onPointerMove={pan}
        onPointerCancel={() => {
          gesture.current = null
        }}
        onPointerUp={finishGesture}
      >
        <figure
          key={image.src}
          className="viewer-slide"
          style={{
            width: `min(${scale}cqw, ${(scale * image.width) / image.height}cqh)`,
          }}
        >
          <img
            src={assetUrl(image.src)}
            alt={imageLabel(image, label, index)}
            width={image.width}
            height={image.height}
            draggable={false}
            style={{ backgroundImage: `url("${previewUrl(image.src)}")` }}
          />
          {!zoomed && image.title && (
            <figcaption>
              <strong>{image.title}</strong>
              {image.description && <span>{image.description}</span>}
            </figcaption>
          )}
        </figure>
      </div>
      <button
        className="viewer-close"
        aria-label="Закрыть"
        onClick={() => dialog.current?.close()}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 5l14 14M19 5 5 19" />
        </svg>
      </button>
      <button
        className="viewer-zoom"
        aria-label={zoomed ? 'Уменьшить' : 'Увеличить'}
        onClick={() => setZoomed(!zoomed)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="8" />
          <path d="M16 16l5 5M7 10.5h7" />
          {!zoomed && <path d="M10.5 7v7" />}
        </svg>
      </button>
      <button
        className="viewer-previous"
        aria-label="Предыдущая работа"
        onClick={() => move(-1)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M15.5 5l-7 7 7 7" />
        </svg>
      </button>
      <button
        className="viewer-next"
        aria-label="Следующая работа"
        onClick={() => move(1)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M8.5 5l7 7-7 7" />
        </svg>
      </button>
    </dialog>
  )
}
