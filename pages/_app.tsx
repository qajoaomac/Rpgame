import type { AppProps } from 'next/app';
import '@/styles/globals.css';
import Script from 'next/script';

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      {/* Load Puter.js for frontend image generation */}
      <Script
        src="https://js.puter.com/v2/"
        strategy="lazyOnload"
      />
      <Component {...pageProps} />
    </>
  );
}

