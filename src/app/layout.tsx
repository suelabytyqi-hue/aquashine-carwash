import type { Metadata, Viewport } from "next";
import "./globals.css";
import Header from "@/components/Header";

export const metadata: Metadata = {
  title: "AquaShine Car Wash",
  description: "Rezervo shërbimin profesional për larjen e veturës.",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#071b33",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="sq" data-scroll-behavior="smooth">
      <body>
        <Header />
        <main>{children}</main>
        <script dangerouslySetInnerHTML={{ __html: `if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js'))}` }} />
      </body>
    </html>
  );
}
