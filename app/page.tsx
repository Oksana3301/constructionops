import { redirect } from "next/navigation";

/**
 * Root Page Component
 * Redirect ke dashboard sebagai halaman utama
 */
export default function HomePage() {
  redirect("/dashboard");
}
