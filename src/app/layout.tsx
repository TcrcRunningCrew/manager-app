import type { Metadata, Viewport } from "next";
import { Anton, Do_Hyeon, JetBrains_Mono } from "next/font/google";
import "../styles/globals.css";
import SessionProvider from "@/components/providers/SessionProvider";
import { AppLifecycle } from "@/components/providers/AppLifecycle";
import { getSession } from "@/lib/auth/viewer";
import { cn } from "@/lib/utils";

// 빌드할 때 내려받아 같은 도메인에서 준다. 외부 폰트 CSS 가 첫 화면을 막지 않는다.
const display = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton", display: "swap" });
const body = Do_Hyeon({ weight: "400", subsets: ["latin"], variable: "--font-do-hyeon", display: "swap" });
const mono = JetBrains_Mono({
  weight: ["500", "600"],
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: process.env.NEXTAUTH_URL ? new URL(process.env.NEXTAUTH_URL) : undefined,
  title: "T.C.R.C",
  description: "T.C.R.C 러닝크루 출석과 랭킹",
  openGraph: {
    title: "T.C.R.C",
    description: "T.C.R.C - 출석",
    images: [{ url: "/og-image.png", width: 1200, height: 600, alt: "T.C.R.C" }],
    type: "website",
    locale: "ko_KR",
    siteName: "T.C.R.C",
  },
  twitter: {
    card: "summary_large_image",
    title: "T.C.R.C",
    description: "T.C.R.C - 출석",
    images: ["/og-image.png"],
  },
  icons: { icon: "/favicon.ico" },
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "TCRC" },
  formatDetection: { telephone: false },
};

// 확대를 막지 않는다. 의도하지 않은 확대(입력칸 포커스, 두 번 탭)는 globals.css 에서 없앤다.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0B0D10",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();

  return (
    <html lang="ko" className={cn("dark", display.variable, body.variable, mono.variable)}>
      <body className="overscroll-none">
        <SessionProvider session={session}>
          <div className="mobile-viewport">{children}</div>
        </SessionProvider>
        <AppLifecycle />
      </body>
    </html>
  );
}
