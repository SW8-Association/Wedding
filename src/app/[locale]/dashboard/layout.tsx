import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { LocaleSwitch, SignOutButton } from "@/components/dashboard/ShellControls";
import { requireUser } from "@/server/access";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const m = await getTranslations("meta");
  return (
    <div className="min-h-screen bg-alabaster">
      <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5">
          <Link href="/dashboard" className="font-[family-name:var(--font-moul)] text-base leading-[2] text-gold">{m("brandKm")}</Link>
          <div className="flex items-center gap-2">
            <span className="hidden text-xs text-muted sm:inline">{user.email}</span>
            <LocaleSwitch />
            <SignOutButton />
          </div>
        </div>
      </header>
      {children}
    </div>
  );
}
