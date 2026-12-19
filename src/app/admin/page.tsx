import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import LoginForm from "@/components/LoginForm";
import { isAdminRequest } from "@/lib/auth";

async function AdminLoginGate() {
  if (await isAdminRequest()) {
    redirect("/admin/dashboard");
  }

  return <LoginForm />;
}

export default function AdminLoginPage() {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-4 py-10">
      <div className="rounded-3xl border border-[var(--line)] bg-[var(--card)] p-6 shadow-[0_10px_30px_rgba(31,41,51,0.05)] md:p-8">
        <p className="text-sm font-medium text-[var(--accent)]">لوحة الأدمن</p>
        <h1 className="mt-2 text-3xl font-bold">تسجيل الدخول</h1>
        <p className="mt-2 mb-6 text-sm text-[var(--muted)]">
          ادخل بالبريد الثابت الخاص بالأدمن لتعديل المكتبة.
        </p>
        <Suspense fallback={<p className="text-sm text-[var(--muted)]">جاري التحقق...</p>}>
          <AdminLoginGate />
        </Suspense>
      </div>
      <Link href="/" className="mt-6 text-center text-sm text-[var(--muted)] hover:text-[var(--accent)]">
        العودة للمكتبة
      </Link>
    </div>
  );
}
