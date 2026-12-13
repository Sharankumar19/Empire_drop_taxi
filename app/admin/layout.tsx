import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin | Empire Drop Taxi",
  description: "Admin panel for managing Empire Drop Taxi operations",
  robots: { index: false, follow: false },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
