import { assetUrl } from './assetUrl'
import { useReveal } from './useReveal'
import { useRef, useState } from 'react'
import { categories } from './catalog'
import { maxUrl } from './content'

const channels = [
  ['phone', 'Телефон', 'tel:+79198993508'],
  ['max', 'MAX', maxUrl],
  ['telegram', 'Telegram', 'https://t.me/va_met'],
  ['email', 'Почта', 'mailto:vv@gk-veteran.ru'],
]

function Gallery({ images, label }: { images: string[]; label: string }) {
  const gallery = useReveal<HTMLDivElement>(':scope > button')
  const viewer = useRef<HTMLDialogElement>(null)
  const [active, setActive] = useState<number | null>(null)
  function move(step: number) {
    setActive((current) =>
      current === null
        ? null
        : (current + step + images.length) % images.length,
    )
  }
  return (
    <div ref={gallery} id="cases" className="gallery">
      {images.map((src, index) => (
        <button
          key={src}
          onClick={() => {
            setActive(index)
            viewer.current?.showModal()
          }}
        >
          <img
            src={assetUrl('previews' + src.replace(/\.[^.]+$/, '.webp'))}
            loading="lazy"
            alt={label + ' — проект ' + (index + 1)}
          />
        </button>
      ))}
      <dialog
        ref={viewer}
        onClose={() => setActive(null)}
        aria-label="Просмотр работ"
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') move(1)
          if (event.key === 'ArrowLeft') move(-1)
        }}
      >
        {active !== null && (
          <img
            src={assetUrl(images[active])}
            alt={label + ' — проект ' + (active + 1)}
          />
        )}
        <div>
          <button onClick={() => move(-1)}>
            <img className="previous" src={assetUrl('next.svg')} alt="" />
            Назад
          </button>
          <button onClick={() => viewer.current?.close()}>Закрыть</button>
          <button onClick={() => move(1)}>
            Далее
            <img src={assetUrl('next.svg')} alt="" />
          </button>
        </div>
      </dialog>
    </div>
  )
}

export default function Packages() {
  const [category, setCategory] = useState(categories[0])
  const [selection, choose] = useState(category.options[0])
  const contacts = useRef<HTMLDialogElement>(null)
  return (
    <section id="packages" className="container">
      <h2>
        Выберите подходящий
        <br />
        пакет услуг
      </h2>
      <div className="filters">
        {categories.map((item) => (
          <button
            key={item.label}
            aria-pressed={item === category}
            onClick={() => {
              if (item === category) return
              setCategory(item)
              choose(item.options[0])
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
      {category.options.length > 1 && (
        <div className="filters variants">
          {category.options.map((option) => (
            <button
              key={option.label}
              aria-pressed={option === selection}
              onClick={() => choose(option)}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
      <div className="plans" key={`plans-${selection.label}`}>
        {selection.plans.map(({ name, price, features }) => (
          <article key={name} className="marked">
            <h3>
              {name} {price && <span>{price}</span>}
            </h3>
            <ul>
              {features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
            <button
              className="button"
              onClick={() => contacts.current?.showModal()}
            >
              начать разработку проекта
            </button>
          </article>
        ))}
      </div>
      {selection.offer.length > 0 && (
        <aside>
          {selection.offer.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </aside>
      )}
      <Gallery key={selection.label} images={selection.images} label={selection.label}/>
      <dialog ref={contacts} className="contact" aria-label="Связаться с нами">
        <button aria-label="Закрыть" onClick={() => contacts.current?.close()}>
          <img src={assetUrl('close.svg')} alt="" />
        </button>
        <h2>Свяжитесь с нами</h2>Любым удобным способом
        <div>
          {channels.map(([icon, name, url]) => (
            <a href={url} key={icon}>
              <img src={assetUrl(icon + '.svg')} alt={name} />
            </a>
          ))}
        </div>
        <a href="tel:+79198993508">8 919 899 35 08</a> |{' '}
        <a href="https://t.me/va_met">@va_met</a>
      </dialog>
    </section>
  )
}
