import type { Metadata } from "next";
import { Suspense } from "react";
import { Inter } from "next/font/google";
import { AccountButton } from "@/components/account-button";
import { AccountLink } from "@/components/account-link";
import { Footer, FooterView } from "@/components/footer";
import { Header } from "@/components/header";
import { Toaster } from "@/components/ui/sonner";
import { CONFIGURACAO_PADRAO } from "@/lib/configuracao";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: {
    default: "Portal Terena",
    template: "%s | Portal Terena",
  },
  description:
    "Conheça a cultura, as aldeias, os projetos, as notícias e as iniciativas do povo Terena.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      data-scroll-behavior="smooth"
      className={`${inter.variable} h-full antialiased`}
    >
      <body className={`${inter.className} flex min-h-full flex-col`}>
        <Header
          account={
            <Suspense fallback={<AccountButton href="/login" label="Entrar" />}>
              <AccountLink />
            </Suspense>
          }
          menuAccount={
            <Suspense fallback={<AccountButton href="/login" label="Entrar" menu />}>
              <AccountLink menu />
            </Suspense>
          }
        />
        <main className="flex-1">{children}</main>
        <Suspense fallback={<FooterView config={CONFIGURACAO_PADRAO} />}>
          <Footer />
        </Suspense>
        <Toaster />
      </body>
    </html>
  );
}
