import type { Metadata } from "next";
import { Toaster } from "@account-system/ui/components/sonner";
import "./globals.css";

export const metadata: Metadata = { title: "Admin Centre" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background text-foreground antialiased">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
