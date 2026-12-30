import './globals.css';

const SITE_URL = 'https://maan-dev-rose.vercel.app';
const SITE_TITLE = 'Nabeel Ameen';
const SITE_DESCRIPTION =
  'Nabeel Ameen — NEW AI, a personal AI assistant for coding, learning, web development and everyday questions. Powered by Google Gemini.';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: '%s · Nabeel Ameen',
  },
  description: SITE_DESCRIPTION,
  applicationName: 'Nabeel Ameen',
  keywords: [
    'Nabeel Ameen',
    'Mohammed Nabeel',
    'NEW AI',
    'AI assistant',
    'Gemini',
    'coding assistant',
    'AI chat',
  ],
  authors: [{ name: 'Nabeel Ameen' }],
  creator: 'Nabeel Ameen',
  openGraph: {
    title: 'Nabeel Ameen — Personal AI Assistant',
    description:
      'Think faster, build smarter, and learn anything with Nabeel Ameen’s NEW AI.',
    siteName: 'Nabeel Ameen',
    type: 'website',
    url: SITE_URL,
    locale: 'en_US',
  },
  twitter: {
    card: 'summary',
    title: 'Nabeel Ameen — Personal AI Assistant',
    description:
      'Think faster, build smarter, and learn anything with Nabeel Ameen’s NEW AI.',
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#08090d' },
    { media: '(prefers-color-scheme: light)', color: '#f5f5f9' },
  ],
};

const themeScript = `
  (function () {
    try {
      var stored = localStorage.getItem('new-ai-theme');
      var theme = stored === 'light' || stored === 'dark'
        ? stored
        : (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
      document.documentElement.dataset.theme = theme;
      document.documentElement.style.colorScheme = theme;
    } catch (error) {
      document.documentElement.dataset.theme = 'dark';
    }
  })();
`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
