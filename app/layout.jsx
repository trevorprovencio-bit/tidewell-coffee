import './base.css';
import Shell from '@/components/Shell';
import Footer from '@/components/Footer';
import PageEffects from '@/components/PageEffects';

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet" />
        <link rel="stylesheet" href="https://unpkg.com/@phosphor-icons/web@2.1.1/src/regular/style.css" />
        {/* Sections only start hidden for their reveal when scripts can run */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <Shell>
          {children}
          <Footer />
        </Shell>
        <PageEffects />
      </body>
    </html>
  );
}
