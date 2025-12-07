// app/layout.js
import './globals.css';

export const metadata = {
  title: 'SmartVisa',
  description: 'Intelligent assistant for visa applications and study abroad.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-[#0A0A0A] text-white font-sans">
        {children}
      </body>
    </html>
  );
}
