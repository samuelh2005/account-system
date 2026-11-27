import Link from "next/link";
import {
  LayoutDashboard,
  LockKeyhole,
  Shield,
  type LucideIcon,
} from "lucide-react";
import { SignOutButton } from "@/components/sign-out-button";
import { Badge } from "@/components/ui/badge";
import { cn } from "cn";

type WorkspaceSection = "dashboard" | "security" | "admin";

const navigation: { label: string; href: string; section: WorkspaceSection; icon: LucideIcon }[] = [
  { label: "Overview", href: "/dashboard", section: "dashboard", icon: LayoutDashboard },
  { label: "Security", href: "/dashboard/security", section: "security", icon: LockKeyhole },
];

export function WorkspaceShell({
  children,
  name,
  email,
  role,
  activeSection,
}: {
  children: React.ReactNode;
  name: string;
  email: string;
  role: string;
  activeSection: WorkspaceSection;
}) {
  const links = role === "admin"
    ? [...navigation, { label: "Admin", href: "/admin", section: "admin" as const, icon: Shield }]
    : navigation;

  return (
    <div className="min-h-screen bg-muted/30">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r bg-background md:flex">
        <Link href="/dashboard" className="flex h-16 items-center gap-3 border-b px-6">
          <span className="grid size-9 place-items-center rounded-lg bg-primary text-primary-foreground">
            <Shield className="size-5" />
          </span>
          <span className="truncate font-semibold">{process.env.NEXT_PUBLIC_APP_NAME ?? "My Service"}</span>
        </Link>
        <div className="px-4 py-6">
          <p className="mb-3 px-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Workspace</p>
          <nav className="space-y-1">
            {links.map(({ label, href, section, icon: Icon }) => (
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
        <div className="mt-auto border-t p-4">
          <div className="flex items-center gap-3 rounded-lg bg-muted/60 p-3">
            <div className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
              {name.slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{name}</p>
              <p className="truncate text-xs text-muted-foreground">{email}</p>
            </div>
          </div>
          <SignOutButton />
        </div>
      </aside>

      <div className="md:pl-64">
        <header className="sticky top-0 z-10 border-b bg-background/90 backdrop-blur">
          <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-8">
            <Link href="/dashboard" className="flex items-center gap-2 font-semibold md:hidden">
              <Shield className="size-5" />
              <span className="max-w-40 truncate">{process.env.NEXT_PUBLIC_APP_NAME ?? "My Service"}</span>
            </Link>
            <p className="hidden text-sm text-muted-foreground md:block">Account workspace</p>
            <div className="flex items-center gap-3">
              <Badge variant={role === "admin" ? "default" : "secondary"}>{role}</Badge>
              <div className="md:hidden"><SignOutButton /></div>
            </div>
          </div>
          <nav className="flex gap-1 overflow-x-auto border-t px-4 py-2 md:hidden">
            {links.map(({ label, href, section, icon: Icon }) => (
              <Link
                key={section}
                href={href}
                aria-current={activeSection === section ? "page" : undefined}
                className={cn(
                  "flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm",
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
