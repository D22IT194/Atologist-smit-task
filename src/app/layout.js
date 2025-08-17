import { Inter } from "next/font/google";
import "./globals.scss";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata = {
  title: "Sign Up - Atologist",
  description: "Create your account and join our platform",
  keywords: "signup, registration, account, atologist",
  authors: [{ name: "Atologist" }],
  viewport: "width=device-width, initial-scale=1",
  icons: {
    icon: '/favicon.svg',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.variable}>
        {children}
      </body>
    </html>
  );
}
