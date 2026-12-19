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
      <div className="rounded-3xl border border-black/10 bg-white p-6 md:p-8">
        <p className="text-sm font-medium text-black">لوحة الأدمن</p>
        <h1 className="mt-2 text-3xl font-bold">تسجيل الدخول</h1>
        <p className="mt-2 mb-6 text-sm text-neutral-500">
          ادخل بالبريد الثابت الخاص بالأدمن لتعديل المكتبة.
        </p>
        <Suspense fallback={<p className="text-sm text-neutral-500">جاري التحقق...</p>}>
          <AdminLoginGate />
        </Suspense>
      </div>
      <Link href="/" className="mt-6 text-center text-sm text-neutral-500 hover:text-black">
        العودة للمكتبة
      </Link>
    </div>
  );
}
