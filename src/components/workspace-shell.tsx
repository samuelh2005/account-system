import Link from "next/link";
import { LayoutDashboard, Users, Shield, type LucideIcon } from "lucide-react";
import { SignOutButton } from "@/components/sign-out-button";
import { cn } from "cn";

type AdminSection = "overview" | "users";

const navigation: { label: string; href: string; section: AdminSection; icon: LucideIcon }[] = [
  { label: "Overview", href: "/admin", section: "overview", icon: LayoutDashboard },
  { label: "Users", href: "/admin/users", section: "users", icon: Users },
];

export function WorkspaceShell({
  children,
  name,
  email,
  activeSection,
}: {
  children: React.ReactNode;
  name: string;
  email: string;
  activeSection: AdminSection;
}) {
  return (
    <div className="min-h-screen bg-muted/30">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r bg-background md:flex">
        <Link href="/admin" className="flex h-16 items-center gap-3 border-b px-6">
          <span className="grid size-9 place-items-center rounded-lg bg-primary text-primary-foreground">
            <Shield className="size-5" />
          </span>
          <span className="font-semibold">Admin console</span>
        </Link>
        <div className="px-4 py-6">
          <p className="mb-3 px-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Administration</p>
          <nav aria-label="Admin navigation" className="space-y-1">
            {navigation.map(({ label, href, section, icon: Icon }) => (
              <Link
                key={section}
                href={href}
                aria-current={activeSection === section ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  activeSection === section
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                )}
              >
                <Icon className="size-4" />
                {label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="mt-auto space-y-3 border-t p-4">
          <div className="flex items-center gap-3 rounded-lg bg-muted/60 p-3">
            <div className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
              {name.slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{name}</p>
              <p className="truncate text-xs text-muted-foreground">{email}</p>
            </div>
          </div>
          <Link href="/dashboard" className="block rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground">
            Account settings
          </Link>
          <SignOutButton />
        </div>
      </aside>

      <div className="md:pl-64">
        <header className="sticky top-0 z-10 border-b bg-background/90 backdrop-blur">
          <div className="flex min-h-16 flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-8 md:h-16 md:flex-nowrap md:py-0">
            <p className="hidden text-sm text-muted-foreground md:block">Administration</p>
            <div className="flex w-full items-center justify-between gap-2 md:hidden">
              <Link href="/admin" className="flex items-center gap-2 font-semibold">
                <Shield className="size-5" />
                Admin console
              </Link>
              <div className="flex items-center gap-1">
                <Link href="/dashboard" className="rounded-md px-2 py-2 text-sm text-muted-foreground">
                  Account
                </Link>
                <SignOutButton />
              </div>
            </div>
            <nav aria-label="Admin navigation" className="hidden gap-1 md:flex">
              {navigation.map(({ label, href, section, icon: Icon }) => (
                <Link
                  key={section}
                  href={href}
                  aria-current={activeSection === section ? "page" : undefined}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm",
                    activeSection === section ? "bg-secondary font-medium" : "text-muted-foreground"
                  )}
                >
                  <Icon className="size-4" />
                  {label}
                </Link>
              ))}
            </nav>
          </div>
          <nav aria-label="Admin navigation" className="flex gap-1 overflow-x-auto px-4 pb-2 md:hidden">
            {navigation.map(({ label, href, section, icon: Icon }) => (
              <Link
                key={section}
                href={href}
                aria-current={activeSection === section ? "page" : undefined}
                className={cn(
                  "inline-flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm",
                  activeSection === section ? "bg-secondary font-medium" : "text-muted-foreground"
                )}
              >
                <Icon className="size-4" />
                {label}
              </Link>
            ))}
          </nav>
        </header>
        <main className="mx-auto w-full max-w-6xl space-y-8 px-4 py-8 sm:px-8 sm:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}
