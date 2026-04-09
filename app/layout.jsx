import './globals.css';

export const metadata = {
  title: 'Calendar Component',
  description: 'An interactive calendar with seasonal backgrounds, reminders, and todos',
  icons: {
    icon: '/favicon.svg',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <div id="root">
          {children}
        </div>
      </body>
    </html>
  );
}
