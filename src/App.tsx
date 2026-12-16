import { assetUrl } from './assetUrl'
import { useState } from 'react'
import {
  capabilities,
  introduction,
  maxUrl,
  principles,
  questions,
  research,
  services,
  team,
} from './content'
import { useReveal } from './useReveal'
import './hero.css'
import './about.css'
import './motion.css'
import Packages from './Packages'

function Hero() {
  return (
    <div className="hero">
      <header className="container">
        <img src={assetUrl('logo.svg')} alt="V’Design" />
        <nav aria-label="Основное меню">
          <a href="#about">о компании</a>
          <a href="#cases">кейсы</a>
          <a href="#packages">услуги</a>
          <a href="#contacts">контакты</a>
        </nav>
      </header>
      <div className="intro-counter" aria-hidden="true">
        <span>01</span>
        <span>02</span>
        <span>03</span>
      </div>
      <div className="hero-grid container">
        <h1>
          Сайт
          <br />
          под ключ
        </h1>
        <div className="tile blank" />
        <div className="tile accent marked" />
        <img className="outline" src={assetUrl('outline.svg')} alt="" />
        <div className="tile scope">
          От лендинга
          <br />
          до крупной
          <br />
          платформы
          <img src={assetUrl('horizontal.svg')} alt="" />
        </div>
        <div className="tile slogan marked">
          <strong>
            По вашим
            <br />
            правилам
          </strong>
          <a className="button" href="#packages">
            обсудить проект
          </a>
        </div>
        <div className="tile spacer" />
        <div className="tile prototype">
          <span>Подготовка прототипа одной страницы за 5 рабочих дней</span>
        </div>
        <div className="tile specialties">
          Интерфейсы
          <br />
          Интеграции с 1С<p>Сайты и интернет‑магазины</p>
        </div>
      </div>
    </div>
  )
}

function About() {
  return (
    <section className="container" id="about">
      <h2 className="company-logo">
        <img
          className="wordmark"
          src={assetUrl('wordmark.svg')}
          alt="V’Design"
        />
      </h2>
      <p className="intro">{introduction}</p>
      <div className="expertise">
        <div className="mobile-design">
          <span>
            Дизайн мобильных приложений + сопровождение и контроль реализации
          </span>
        </div>
        <div className="web-design">
          <span>Интернет-магазины и корпоративные сайты</span>
        </div>
        <div className="landing-design">
          <span>
            Лендинги
            <br />и сайты-визитки
          </span>
        </div>
        <a className="team-link" href="#team">
          <img src={assetUrl('arrow.svg')} alt="" />
          <span className="button">больше о команде</span>
        </a>
        <div className="analytics">
          <div className="ai-badge">
            <img src={assetUrl('ai.svg')} alt="" />
          </div>
          <small>Применяем ИИ только там, где он экономит время и деньги</small>
          <span>Аналитика, дизайн, разработка под ключ</span>
        </div>
      </div>
      <div className="metrics">
        {[
          ['10+', 'постоянных партнёров'],
          ['100%', 'погружения в каждый проект'],
          ['1/1', 'индивидуальный подход к каждому клиенту'],
          ['<5>', 'фиксированные сроки и прозрачная стоимость'],
        ].map(([value, label]) => (
          <div key={value}>
            <strong>
              {value === '100%' ? (
                <img
                  className="percent"
                  src={assetUrl('percent.svg')}
                  alt="100%"
                />
              ) : (
                value
              )}
            </strong>
            <img src={assetUrl('measure.svg')} alt="" />
            <span>{label}</span>
          </div>
        ))}
      </div>
      <h2>Ключевые компетенции</h2>
      <div className="capabilities">
        {capabilities.map((item) => (
          <div key={item} className="marked">
            {item}
          </div>
        ))}
        <a href="#packages">
          Обсудить проект
          <img src={assetUrl('forward.svg')} alt="" />
        </a>
      </div>
    </section>
  )
}

function Services() {
  return (
    <section className="dark">
      <div className="container">
        <h2>Наши услуги</h2>
        <div className="services">
          <div className="service-accent marked" aria-hidden="true">
            <img src={assetUrl('service-line.svg')} alt="" />
          </div>
          {services.map(({ title, description }) => (
            <article key={title}>
              <h3>{title}</h3>
              {description.map((item) => (
                <p key={item}>{item}</p>
              ))}
              <a href="#packages" className="button">
                обсудить проект
              </a>
            </article>
          ))}
          <div
            className="decoration service-marker marked"
            aria-hidden="true"
          />
          <div className="decoration service-chart" aria-hidden="true">
            <img src={assetUrl('chart.svg')} alt="" />
          </div>
          <div className="decoration service-spacer" aria-hidden="true" />
        </div>
      </div>
    </section>
  )
}

function Team() {
  return (
    <section id="team" className="container">
      <img className="monogram" src={assetUrl('monogram.svg')} alt="" />
      <h2>Наша команда</h2>
      <p className="intro">
        Профессионалы с экспертизой в своей области и дополнительными
        компетенциями. Команда работает с полным циклом разработки — от анализа
        до готового продукта.
      </p>
      <div className="team">
        {team.map(({ name, role, bio, portrait, portfolio }) => (
          <article key={name}>
            {portrait && <img loading="lazy" src={assetUrl(portrait)} alt="" />}
            <div>
              <h3>{name}</h3>
              <em>{role}</em>
              <p>{bio}</p>
              {portfolio && <a href={portfolio}>портфолио</a>}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

function Approach() {
  return (
    <section className="dark">
      <div className="container approach">
        <h2>Воплотите ваш проект в жизнь</h2>
        <div>
          {research.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
        <div>
          {principles.map(({ title, text }) => (
            <article key={title}>
              <strong>{title}</strong>
              <img src={assetUrl('scale.svg')} alt="" />
              <span>{text}</span>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function Faq() {
  const [selected, select] = useState(0)
  return (
    <section className="dark">
      <div className="container faq">
        <div className="marked">
          <h2>FAQ</h2>
          {questions.map(({ question }, index) => (
            <button
              key={question}
              aria-pressed={selected === index}
              onClick={() => select(index)}
            >
              <img src={assetUrl('arrow.svg')} alt="" />
              {question}
            </button>
          ))}
        </div>
        <article className="marked" aria-live="polite">
          <div key={selected} className="answer">
            <h3>{questions[selected].question}</h3>
            <p>{questions[selected].answer}</p>
          </div>
        </article>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer id="contacts" className="dark">
      <div className="container">
        <div>
          <h3>ООО «Ветеран. Цифровые решения»</h3>
          <p>
            344045, Ростовская область,<br/>
            г. Ростов-на-Дону,<br/>
            ул. Миронова, д. 2д
          </p>
          ОГРН 1056163019131
          <br />
          ИНН 6163073630
        </div>
        <address>
          <h3>Контакты</h3>
          <a href="mailto:vv@gk-veteran.ru">
            <img src={assetUrl('footer-email.svg')} alt="" />
            vv@gk-veteran.ru
          </a>
          <a href="tel:+79198993508">
            <img src={assetUrl('footer-phone.svg')} alt="" />
            +7 (919) 899-35-08 · Валерия
          </a>
          <a href="https://t.me/va_met">Telegram</a> · <a href={maxUrl}>MAX</a>
        </address>
        <small>
          Сайт не является публичной офертой и носит информационный характер
        </small>
      </div>
    </footer>
  )
}

export default function App() {
  const main = useReveal<HTMLElement>(
    [
      'h2:not(.company-logo)',
      '.expertise > div',
      '.expertise > div > *',
      '.team-link .button',
      '.metrics > div > *',
      '.capabilities > *',
      '.services > *',
      '.team article',
      '.approach article > *',
    ].join(', '),
  )
  return (
    <>
      <Hero />
      <main ref={main}>
        <About />
        <Services />
        <Team />
        <Approach />
        <Packages />
        <section id="blog" hidden>
          <h2>Блог</h2>
        </section>
        <section id="vacancies" hidden>
          <h2>Вакансии</h2>
        </section>
        <Faq />
      </main>
      <Footer />
    </>
  )
}
