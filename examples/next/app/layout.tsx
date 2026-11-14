import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ThemeProvider } from "@yuhpapayuh/lab-ds";

import "./globals.css";

export const metadata: Metadata = {
  title: "lab-ds · Next.js example",
};

// ThemeProvider is a Client Component from the package, rendered here from a
// Server Component layout. Press "d" to toggle dark mode.
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
