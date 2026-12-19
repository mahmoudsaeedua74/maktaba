import { Suspense } from "react";
import { redirect } from "next/navigation";
import AdminDashboard from "@/components/AdminDashboard";
import { isAdminRequest } from "@/lib/auth";

async function AdminDashboardGate() {
  if (!(await isAdminRequest())) {
    redirect("/admin");
  }

  return <AdminDashboard />;
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="px-4 py-16 text-center text-[var(--muted)]">جاري التحميل...</div>
      }
    >
      <AdminDashboardGate />
    </Suspense>
  );
}
