import { createGlobalStyle } from 'styled-components'
import { SessionProvider } from 'next-auth/react'
import Head from 'next/head' 

const GlobalStyle = createGlobalStyle`
  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; font-family: system-ui; background: #f9fafb; }
  a { color: #4f46e5; text-decoration: none; }
`

export default function App({ Component, pageProps: { session, ...pageProps } }) {
  return (
    <SessionProvider session={session}>
      <Head>
        <title>Pick of Day Bot</title>
        
        <link rel="icon" type="image/png" href="/faviconlight.png" />

        <link rel="apple-touch-icon" href="/faviconlight.png" />
        <link rel="manifest" href="/manifest.json" />
        
        <meta property="og:image" content="https://pickofdaybot.com/og-image.png" />
        <meta property="og:title" content="Pick of Day Bot" />
        <meta property="og:description" content="Use deep data analysis to your advantage." />
        <meta property="og:url" content="https://pickofdaybot.com/" />
        <meta property="og:type" content="website" />
      </Head>
      <GlobalStyle />
      <Component {...pageProps} />
    </SessionProvider>
  )
}