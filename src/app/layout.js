import "./globals.css";

export const metadata = {
  title: "EcoPickup",
  description: "Smart Waste Collection and Recycling Platform",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">{children}</body>
    </html>
  );
}
