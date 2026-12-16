import { assetUrl } from './assetUrl'
import Gallery from './Gallery'
import { useRef, useState } from 'react'
import { categories } from './catalog'
import { maxUrl } from './content'

const channels = [
  ['phone', 'Телефон', 'tel:+79198993508'],
  ['max', 'MAX', maxUrl],
  ['telegram', 'Telegram', 'https://t.me/va_met'],
  ['email', 'Почта', 'mailto:vv@gk-veteran.ru'],
]

export default function Packages() {
  const [category, setCategory] = useState(categories[0])
  const [selection, choose] = useState(category.options[0])
  const { offer } = selection
  const contacts = useRef<HTMLDialogElement>(null)
  return (
    <section id="packages">
      <div className="container">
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
        {Array.isArray(offer) ? (
          offer.length > 0 && (
            <aside className="landing-offer">
              {offer.map((text) => (
                <p key={text}>{text}</p>
              ))}
            </aside>
          )
        ) : (
          <aside className="presentation-offer marked">
            <h3>{offer.title}</h3>
            <p>{offer.description}</p>
            <p>{offer.condition}</p>
            <strong>{offer.price}</strong>
          </aside>
        )}
      </div>
      <Gallery
        key={selection.label}
        images={selection.images}
        label={selection.label}
      />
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
