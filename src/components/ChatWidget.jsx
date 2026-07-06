import { useEffect, useRef, useState } from 'react'

// In a real integration this would point at the vendor's hosted URL,
// e.g. "https://widget.tawk.to/xxxx" or "https://chatbase.co/chatbot-iframe/xxxx".
// Here it's our own /chatbot.html standing in for that third-party service.
const CHATBOT_SRC = '/chatbot.html'

// If the widget were truly on another domain, set this to that exact
// origin (e.g. "https://widget.somevendor.com") instead of "*".
const CHATBOT_ORIGIN = '*'

export default function ChatWidget({ userName, theme, open, onEvent }) {
  const iframeRef = useRef(null)
  const [ready, setReady] = useState(false)

  // Send a command down into the iframe.
  const sendToChatbot = (type, payload) => {
    iframeRef.current?.contentWindow?.postMessage(
      { source: 'react-host', type, payload },
      CHATBOT_ORIGIN
    )
  }

  // Listen for events coming UP from the iframe.
  useEffect(() => {
    function handleMessage(event) {
      const msg = event.data
      if (!msg || msg.source !== 'iframe-chatbot') return

      if (msg.type === 'CHATBOT_READY') {
        setReady(true)
        return
      }
      onEvent?.(msg)
    }

    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [onEvent])

  // Once the bot signals it's ready, introduce the logged-in user.
  useEffect(() => {
    if (ready) sendToChatbot('SET_USER', { name: userName })
  }, [ready, userName])

  // Whenever the app's theme changes, tell the bot to match it.
  useEffect(() => {
    if (ready) sendToChatbot('SET_THEME', { theme })
  }, [ready, theme])

  return (
    <div className={`chat-widget ${open ? 'open' : 'closed'}`}>
      <iframe
        ref={iframeRef}
        title="Support chatbot"
        src={CHATBOT_SRC}
        className="chat-iframe"
      />
    </div>
  )
}
