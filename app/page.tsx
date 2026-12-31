import { notFound } from 'next/navigation'
import Script from 'next/script'

export default function Page() {
  // quebra proposital para testar o CI: a home passa a responder 404
  notFound()

  return (
    <>
      <div className="app" id="app">
        <header className="top">
          <div className="logo">
            <svg viewBox="0 0 40 40" fill="none" stroke="#fff" strokeWidth="2.6">
              <rect x="10" y="6" width="20" height="28" rx="2" />
              <path d="M4 13v14M36 13v14M10 20h20" />
            </svg>
            <span>
              <b>MFIT</b>
              <i>PERSONAL</i>
            </span>
          </div>
          <button className="clock" id="cal" aria-label="Cronograma">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="#26344b"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
              <path d="M3.5 10h17M8 3v4M16 3v4" />
            </svg>
          </button>
        </header>
        <section className="hero" id="hero">
          <button className="start" id="start">
            INICIAR
          </button>
          <p id="msg">
            Você está no &quot;modo visualização&quot;.
            <br />
            Aperte INICIAR para começar seu treino.
          </p>
        </section>
        <main id="list"></main>
        <footer className="bar" role="tablist" id="tabs"></footer>
      </div>
      <Script src="/app.js" strategy="afterInteractive" />
    </>
  )
}
