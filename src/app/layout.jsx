import './globals.css';

export const metadata = {
  title: 'WeLearn Academy | Management Portal',
  description: 'Role-based academy operations & content management portal',
  icons: {
    icon: [
      { url: '/images/We_learn_symbol.png', type: 'image/png' },
      { url: '/favicon.png', type: 'image/png' },
    ],
    shortcut: '/images/We_learn_symbol.png',
    apple: '/images/We_learn_symbol.png',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
