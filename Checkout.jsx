import React, { useEffect, useRef, useState } from 'react'
import { promo } from './courses'

const base = 'https://tvoi-shag.online/pl/lite/widget/'
const urlFor = (course, route) => base + route + '?id=' + course.widget

function OrderForm({course, reload}) {
  const box = useRef(null)
  const [state, set] = useState('loading')
  useEffect(() => {
    const host = box.current
    const script = document.createElement('script')
    script.id = course.scriptId
    script.src = urlFor(course, 'script')
    script.async = true
    let disposed = false
    const fail = () => { if (!disposed) set('failed') }
    const timer = setTimeout(fail, 18000)
    const check = () => {
      const frame = host.querySelector('iframe')
      if (!frame || disposed) return
      frame.title = 'Форма оплаты курса «' + course.title + '»'
      if (frame.getBoundingClientRect().height > 100) {
        clearTimeout(timer)
        set('ready')
      }
    }
    const size = new ResizeObserver(check)
    size.observe(host)
    // The GetCourse loader looks up the script by its original ID.
    // It normally starts on DOMContentLoaded. A late-mounted dialog starts it once here.
    function launch() {
      if (disposed || !host.isConnected || script.parentNode !== host) return
      const start = window['startWidget' + course.scriptId]
      if (typeof start !== 'function') { fail(); return }
      try { start(); check() } catch { fail() }
    }
    script.onload = () => {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', launch, { once: true })
      } else launch()
    }
    script.onerror = fail
    host.append(script)
    return () => {
      disposed = true
      size.disconnect()
      clearTimeout(timer)
      document.removeEventListener('DOMContentLoaded', launch)
      script.onerror = script.onload = null
      host.replaceChildren()
    }
  }, [course])

  return <>
    {state === 'loading' && <p role="status" className="pending"><span/>Загружаем форму оплаты…</p>}
    {state === 'failed' && <div role="alert" className="fallback">
      <p>Не удалось загрузить форму. Откройте её в отдельном окне или попробуйте ещё раз.</p>
      <a className="cta" href={urlFor(course, 'widget')} target="_blank" rel="noopener noreferrer">Открыть форму</a>
      <button onClick={reload}>Попробовать ещё раз</button>
    </div>}
    <div className="gc" ref={box} aria-busy={state !== 'ready'} />
  </>
}

export default function Checkout({ course, dismiss }) {
  const dialog = useRef(null)
  const [attempt, retry] = useState(0)
  useEffect(() => {
    const element = dialog.current
    element.showModal()
    const old = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = old
      element.close()
    }
  }, [])
  return <dialog ref={dialog} aria-labelledby="orderTitle" onCancel={dismiss}
      onClick={e => { if (e.target === e.currentTarget) dismiss() }}>
    <div className="sheet">
      <div className="topline">
        <p>Оформление заказа</p>
        <button className="cross" aria-label="Закрыть" onClick={dismiss}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>
        </button>
      </div>
      <div className="summary">
        <img src={course.cover} alt="" width="90" height="90"/>
        <div><h2 id="orderTitle">{course.title}</h2><p>{promo.price}</p></div>
      </div>
      <OrderForm key={attempt} course={course} reload={() => retry(n => n + 1)} />
    </div>
  </dialog>
}
