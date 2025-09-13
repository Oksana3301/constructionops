import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { MainLayout } from "@/components/layout/main-layout";
import { type UserSession } from "@/lib/types";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ConstructionOps Hub",
  description: "Comprehensive construction project management and monitoring system",
};

// Mock user session - dalam implementasi nyata akan dari authentication provider
const mockUser: UserSession = {
  user: {
    id: "user-1",
    email: "admin@constructionops.com",
    full_name: "Admin User",
    avatar_url: "/avatars/admin.jpg",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  groups: [
    {
      group_id: "group-1",
      user_id: "user-1",
      role: "exec",
      consent: true,
      joined_at: new Date().toISOString(),
    },
  ],
  permissions: ["*"], // Full access for demo
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <MainLayout user={mockUser}>
          {children}
        </MainLayout>
      </body>
    </html>
  );
}
