import type { Metadata } from "next";
import localFont from "next/font/local";
import { Starfield } from "@/components/Starfield";
import "./globals.css";

const pretendard = localFont({
  src: "../fonts/PretendardVariable.woff2",
  variable: "--font-pretendard",
  weight: "45 920",
  display: "swap",
});

const maruBuri = localFont({
  src: [
    {
      path: "../fonts/MaruBuri-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../fonts/MaruBuri-SemiBold.woff2",
      weight: "600",
      style: "normal",
    },
  ],
  variable: "--font-maruburi",
  display: "swap",
});

export const metadata: Metadata = {
  title: "moonchild",
  description: "이별 이후를 지나는 사람들의 익명 커뮤니티",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      data-theme="dark"
      className={`${pretendard.variable} ${maruBuri.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Starfield />
        {children}
      </body>
    </html>
  );
}
