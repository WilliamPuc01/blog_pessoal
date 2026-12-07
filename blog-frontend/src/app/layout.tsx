import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Header from "@/components/Header";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Blog do William", template: "%s · Blog do William" },
  description: "Estudos, projetos e anotações sobre desenvolvimento de software.",
};

/**
 * Roda antes da pintura: aplica o tema salvo (ou o do sistema) e o modo Lista/Grade
 * dos artigos no <html>, evitando "flash". Mantenha em sincronia com ThemeToggle e ViewToggle.
 */
const themeScript = `(function(){var d=document.documentElement;try{var t=localStorage.getItem("theme");if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}d.dataset.theme=t;if(localStorage.getItem("postsView")==="grid")d.dataset.postsView="grid"}catch(e){d.dataset.theme="light"}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: o data-theme é definido pelo script antes do React hidratar
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full flex flex-col font-sans">
        <Header />
        {/* Páginas largas (post, admin) marcam um elemento com data-wide */}
        <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 has-[[data-wide]]:max-w-6xl">{children}</main>
        <footer className="border-t border-border py-6 text-center text-sm text-muted">
          Feito com Next.js + Spring Boot + MongoDB
        </footer>
      </body>
    </html>
  );
}
