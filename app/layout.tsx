import './globals.css';
import './styles/site.css';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                var lang = localStorage.getItem('lang') || 'en';
                document.documentElement.lang = lang;
              })();
            `,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
