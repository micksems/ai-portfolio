import "./globals.css";

export const metadata = {
  title: "Misha Semenov | Business Analytics & AI",
  description: "Explore Misha Semenov’s UN document search assistant, NCAA prediction model and analytics projects in Python, SQL and Tableau.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
