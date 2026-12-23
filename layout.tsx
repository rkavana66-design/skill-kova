import "./globals.css";
export const metadata = { title: "Micro-tutoring", description: "Watch a tutor teach, then book" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body className="antialiased">{children}</body></html>;
}
