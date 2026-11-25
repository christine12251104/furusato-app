import type { Metadata, Viewport } from "next";
import { Inter, Noto_Sans_JP } from "next/font/google";
import { PwaRegister } from "@/components/pwa-register";
import { AppProvider } from "@/lib/app-context";
import "./globals.css";

const noto = Noto_Sans_JP({
  subsets: ["latin"],
  weight: ["400", "500", "700", "800"],
  variable: "--font-noto",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "ふるログ",
    template: "%s | ふるログ",
  },
  description: "ふるさと納税の寄附・申請・返礼品をまとめて管理するアプリ",
  applicationName: "ふるログ",
  appleWebApp: {
    capable: true,
    title: "ふるログ",
    statusBarStyle: "default",
  },
  icons: {
    icon: [{ url: "/favicon.png", sizes: "64x64", type: "image/png" }],
    apple: "/logo.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#d8a7b1",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja" className={`${noto.variable} ${inter.variable} h-full`}>
      <body className="min-h-dvh font-sans antialiased">
        <AppProvider>
          {children}
          <PwaRegister />
        </AppProvider>
      </body>
    </html>
  );
}
