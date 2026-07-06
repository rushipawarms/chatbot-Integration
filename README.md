# React ⇄ Iframe Chatbot Demo

A minimal, runnable project showing how a React app talks to a chatbot
embedded via `<iframe>` — the same pattern used for real free/third-party
widgets like Tawk.to, Crisp, or Chatbase.

## Why an iframe?

Most free third-party chatbots give you either a `<script>` widget or an
`<iframe src="https://their-domain.com/...">` embed. Once it's an iframe,
your React code and the bot's code run in **two separate documents** and
can't touch each other's DOM or JS directly. The only bridge is the
browser's `window.postMessage` API. This project simulates that exact
setup with our own tiny bot, so you can inspect the messages going both
directions without needing any API key or account.

## Project structure

```
chatbot-iframe-demo/
├── public/
│   └── chatbot.html      # the "third-party" chatbot (plain HTML/JS)
├── src/
│   ├── components/
│   │   └── ChatWidget.jsx  # wraps the iframe, sends/receives postMessage
│   ├── App.jsx             # app shell: theme toggle, message log, FAB button
│   ├── App.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

## Run it

```bash
npm install
npm run dev
```

Then open the printed localhost URL (usually http://localhost:5173).

## What to try

1. Click the floating 💬 button — the chat panel (an iframe) slides in.
2. The bot greets you by name ("Aditi") — React sent that name into the
   iframe as soon as the bot signaled it was ready.
3. Type "hello", "theme", or "help" into the chat.
4. Close the chat, send another message... watch the unread badge appear
   on the 💬 button — that count is tracked entirely in React, based on
   events received FROM the iframe.
5. Click "Toggle theme" — the iframe's colors update live, driven by a
   message sent FROM React INTO the iframe.
6. Every message is also mirrored into the "Message log" panel on the
   page — proving the host app can observe the whole conversation even
   though it's rendered inside a different document.

## How the communication works

**React → iframe** (`ChatWidget.jsx`):
```js
iframeRef.current.contentWindow.postMessage(
  { source: 'react-host', type: 'SET_USER', payload: { name: 'Aditi' } },
  CHATBOT_ORIGIN
)
```

**iframe → React** (`public/chatbot.html`):
```js
window.parent.postMessage(
  { source: 'iframe-chatbot', type: 'BOT_MESSAGE', payload: { text } },
  PARENT_ORIGIN
)
```

**React listens for iframe events** (`ChatWidget.jsx`):
```js
useEffect(() => {
  function handleMessage(event) {
    const msg = event.data
    if (!msg || msg.source !== 'iframe-chatbot') return
    // ...handle CHATBOT_READY, USER_MESSAGE, BOT_MESSAGE
  }
  window.addEventListener('message', handleMessage)
  return () => window.removeEventListener('message', handleMessage)
}, [])
```

A `source` field on every message acts as a lightweight namespace, so the
two sides never confuse their own messages for the other's.

## Adapting this to a real free chatbot

Swap `CHATBOT_SRC` in `ChatWidget.jsx` from `/chatbot.html` to the vendor's
hosted iframe URL. Two things change once it's genuinely cross-origin:

1. **Lock down the origin.** Replace the `'*'` wildcard in both
   `CHATBOT_ORIGIN` (React side) and `PARENT_ORIGIN` (bot side) with the
   exact origin string (e.g. `https://widget.tawk.to`). Never leave `'*'`
   in production — it lets any page that can load your iframe (or that
   your iframe loads) intercept or spoof messages.
2. **Match the vendor's actual message contract.** Most vendors document
   specific event names/payloads (or none at all, if they don't support
   two-way messaging). You'd replace the custom `SET_USER` / `BOT_MESSAGE`
   protocol above with whatever that vendor publishes — the wiring
   (`postMessage` + a `message` event listener) stays the same.

## Notes

- This demo's "bot" is a tiny rule-based script (see the bottom of
  `public/chatbot.html`) — no external API, no cost, works offline.
- Not every third-party widget supports two-way `postMessage`; some are
  iframe-only with no public message API, in which case you can only
  control size/visibility of the iframe from React, not its contents.
