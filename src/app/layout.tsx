import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pomodoro",
  description:
    "Offline-first Liquid Glass Pomodoro timer with synthesized focus audio and local task management.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Pomodoro",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#070b14",
};

const APPEARANCE_BOOT_SCRIPT = `
(function(){
  try {
    var raw = localStorage.getItem('pomodoro.liquid.v1');
    if (raw) {
      var parsed = JSON.parse(raw);
      var app = parsed && parsed.settings && parsed.settings.appearance;
      if (app === 'auto') {
        var isLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
        document.documentElement.dataset.appearance = isLight ? 'light' : 'dark';
      } else if (app === 'light' || app === 'dark') {
        document.documentElement.dataset.appearance = app;
      }
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-appearance="dark" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: APPEARANCE_BOOT_SCRIPT }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
