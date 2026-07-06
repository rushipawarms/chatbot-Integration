import { useCallback, useState } from 'react'
import ChatWidget from './components/ChatWidget.jsx'

export default function App() {
  const [open, setOpen] = useState(false)
  const [theme, setTheme] = useState('light')
  const [log, setLog] = useState([])
  const [unread, setUnread] = useState(0)

  const userName = 'Aditi'

  const handleEvent = useCallback((msg) => {
    setLog((prev) => [...prev, { ...msg, ts: new Date().toLocaleTimeString() }])
    if (msg.type === 'BOT_MESSAGE') {
      setUnread((u) => (open ? u : u + 1))
    }
  }, [open])

  const toggleWidget = () => {
    setOpen((o) => !o)
    if (!open) setUnread(0)
  }

  return (
    <div className={`app ${theme}`}>
      <header className="app-header">
        <h1>React ⇄ Iframe Chatbot Demo</h1>
        <p>
          The chat widget below is a separate document loaded via
          <code> &lt;iframe src="/chatbot.html"&gt;</code>. React and the iframe
          only talk through <code>window.postMessage</code> — the same pattern
          used for real third-party bots like Tawk.to, Crisp, or Chatbase.
        </p>
        <button
          className="theme-toggle"
          onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        >
          Toggle theme ({theme})
        </button>
      </header>

      <main className="app-main">
        <section className="log-panel">
          <h2>Message log (received from iframe via postMessage)</h2>
          {log.length === 0 && <p className="muted">No messages yet — open the chat and say hi.</p>}
          <ul>
            {log.map((entry, i) => (
              <li key={i}>
                <span className="ts">{entry.ts}</span>
                <span className={`tag ${entry.type}`}>{entry.type}</span>
                <span>{entry.payload?.text ?? JSON.stringify(entry.payload)}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <ChatWidget
        userName={userName}
        theme={theme}
        open={open}
        onEvent={handleEvent}
      />

      <button className="fab" onClick={toggleWidget}>
        {open ? '✕' : '💬'}
        {unread > 0 && !open && <span className="badge">{unread}</span>}
      </button>
    </div>
  )
}
