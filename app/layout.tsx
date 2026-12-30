import "./globals.css";
export const metadata = { title: "IR Academic Library" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body className="flex min-h-screen flex-col">
    <div className="flex-1">{children}</div>
    <footer className="border-t border-line p-6 text-center text-sm">Resource Center by ANGGUR</footer>
  </body></html>);
}
