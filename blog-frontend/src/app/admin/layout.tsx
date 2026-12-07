import { Suspense } from "react";
import AdminNav, { AdminNavView } from "@/components/admin/AdminNav";
import { logoutAction } from "../login/actions";

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div data-wide>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <Suspense fallback={<AdminNavView pathname="" />}>
          <AdminNav />
        </Suspense>
        <form action={logoutAction}>
          <button type="submit" className="text-sm text-muted hover:text-foreground">
            Sair
          </button>
        </form>
      </div>
      {children}
    </div>
  );
}
