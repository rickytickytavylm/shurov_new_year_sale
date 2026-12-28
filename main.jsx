import React, {useEffect, useState} from 'react'
import {createRoot} from 'react-dom/client'
import {flushSync} from 'react-dom'
import './style.css'
import Footer from './Footer'
import Checkout from './Checkout'
import Snowfall from './Snowfall'
import {courses, promo} from './courses'
import desktop from './media/desktop.webp'
import desktopLarge from './media/desktop-4k.webp'
import mobile from './media/mobile.webp'
import mobileLarge from './media/mobile-4k.webp'

const saleOpen = () => Date.now() < Date.parse(promo.endExclusive)

function Hero({active}) {
  return <header id="top" className="hero">
    <picture className="village">
      <source media="(max-width: 700px)" srcSet={mobile + ' 941w, ' + mobileLarge + ' 2161w'} sizes="100vw"/>
      <img src={desktop} srcSet={desktop + ' 1774w, ' + desktopLarge + ' 3840w'} sizes="100vw" fetchPriority="high" alt=""/>
    </picture>
    <div className="intro">
      <p className="brand">Школа доктора Шурова</p>
      <h1>{active ? <>Новогодняя <span>распродажа</span><br/>видеокурсов</> : <>Видеокурсы<br/>школы Шурова</>}</h1>
      {active ? <p className="special">Любой курс за <b>{promo.price}</b> <span>до {promo.date}</span></p>
        : <p className="special">Новогодняя распродажа завершена</p>}
      <a className="cta" href="#courses">Выбрать курс</a>
    </div>
  </header>
}

function Course({course, active, purchase}) {
  const titleId = course.id + '-title'
  return <article className="course" id={course.id} aria-labelledby={titleId}>
    <div className="courseInfo">
      <p className="topic">{course.topic}</p>
      <h3 id={titleId}>{course.title}</h3>
      <p className="who">{course.intro}</p>
      {course.author && <p className="instructor">{course.author}</p>}
      {course.format && <p className="format">{course.format}</p>}
    </div>
    <div className="postcard">
      <img src={course.cover} alt="" width="623" height="623" decoding="async" />
      <div className="byline">
        {active ? <>
          <p><b>{promo.price}</b><span>до {promo.date}</span></p>
          <button type="button" className="glass" aria-haspopup="dialog"
            aria-label={'Купить курс «' + course.title + '»'} onClick={() => purchase(course)}>
            Купить курс
          </button>
        </> : <a className="glass" href="https://t.me/Shurovhelp911" target="_blank" rel="noreferrer">Уточнить стоимость</a>}
      </div>
    </div>
    <dl className="curriculum" aria-label="Программа курса">
      {course.lessons.map(([title, detail]) => <div key={title}>
        <dt>{title}</dt>
        <dd>{detail}</dd>
      </div>)}
    </dl>
  </article>
}

function Catalogue({purchase, active}) {
  return <section id="courses" className="catalogue" aria-labelledby="catalogTitle">
    <div className="catalogIntro">
      <h2 id="catalogTitle">Выберите видеокурс</h2>
      {active && <p>Праздничная цена действует по {promo.date} включительно.</p>}
    </div>
    {courses.map(course => <Course key={course.id} course={course} active={active} purchase={purchase}/>)}
  </section>
}

function App() {
  const [active, setActive] = useState(saleOpen)
  const [order, setOrder] = useState(null)
  const [snow, setSnow] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setSnow(!media.matches)
    media.addEventListener?.('change', update)
    return () => media.removeEventListener?.('change', update)
  }, [])
  useEffect(() => {
    function refresh() {
      const open = saleOpen()
      setActive(open)
      if (!open) setOrder(null)
    }
    const timer = setInterval(refresh, 30000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])
  function purchase(course) {
    if (saleOpen()) setOrder(course)
    else setActive(false)
  }
  return <>
    <main>
      <Hero active={active}/>
      <Catalogue active={active} purchase={purchase}/>
    </main>
    <Footer courses={courses} snow={snow} toggleSnow={() => setSnow(value => !value)}/>
    <Snowfall paused={Boolean(order)} enabled={snow}/>
    {active && order && <Checkout course={order} dismiss={() => setOrder(null)}/>}
  </>
}
// Make all anchors available before the browser resolves the initial fragment.
const root = createRoot(document.getElementById('root'))
flushSync(() => root.render(<App/>))
