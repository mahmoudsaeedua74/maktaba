import { Suspense } from "react";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import LibraryAccordion from "@/components/LibraryAccordion";
import { connectDB, getMongoErrorMessage, getMongoUri } from "@/lib/mongodb";
import { sanitizeHtml } from "@/lib/sanitize";
import type { LibraryItem } from "@/lib/types";
import { LibraryItem as LibraryItemModel, serializeItem } from "@/models/LibraryItem";

async function LibraryList() {
  if (!getMongoUri()) {
    return (
      <div className="rounded-3xl border border-black/10 bg-white px-6 py-16 text-center text-neutral-500">
        ضع رابط MongoDB في ملف الإعدادات حتى تظهر المكتبة.
      </div>
    );
  }

  try {
    await connectDB();
    const docs = await LibraryItemModel.find().sort({ createdAt: -1 });
    const items: LibraryItem[] = docs.map((doc) => {
      const item = serializeItem(doc);
      return { ...item, description: sanitizeHtml(item.description) };
    });

    return <LibraryAccordion items={items} />;
  } catch (error) {
    return (
      <div className="rounded-3xl border border-black/10 bg-white px-6 py-16 text-center text-neutral-500">
        {getMongoErrorMessage(error)}
      </div>
    );
  }
}

export default function HomePage() {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-3xl flex-col px-4 py-8 md:px-6 md:py-12">
      <header className="mb-8">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-black px-3 py-1 text-sm font-medium text-black">
          <BookOpen className="h-4 w-4" />
          المكتبة
        </div>
        <h1 className="text-3xl font-bold md:text-4xl">المحتوى المتاح</h1>
        <p className="mt-3 max-w-xl text-neutral-500">
          اضغط على أي عنوان لفتح التفاصيل، الصور، الملفات أو الفيديو.
        </p>
      </header>

      <main className="flex-1">
        <Suspense
          fallback={
            <div className="rounded-3xl border border-black/10 bg-white px-6 py-16 text-center text-neutral-500">
              جاري تحميل المكتبة...
            </div>
          }
        >
          <LibraryList />
        </Suspense>
      </main>

      <footer className="mt-10 text-center text-sm text-neutral-500">
        <Link href="/admin" className="hover:text-black">
          دخول الأدمن
        </Link>
      </footer>
    </div>
  );
}
