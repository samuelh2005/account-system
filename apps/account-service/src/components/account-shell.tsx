import Link from "next/link";
import { UserRound, LockKeyhole, Shield } from "lucide-react";
import { SignOutButton } from "@/components/sign-out-button";
import { cn } from "@account-system/ui/utils";

type AccountSection = "profile" | "security";

export function AccountShell({
  children,
  name,
  email,
  isAdmin,
  activeSection,
}: {
  children: React.ReactNode;
  name: string;
  email: string;
  isAdmin: boolean;
  activeSection: AccountSection;
}) {
  const links = [
    { label: "Profile", href: "/dashboard", section: "profile" as const, icon: UserRound },
    { label: "Security", href: "/dashboard/security", section: "security" as const, icon: LockKeyhole },
  ];

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="border-b bg-background">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-8">
          <Link href="/dashboard" className="flex min-w-0 items-center gap-3 font-semibold">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
              <Shield className="size-5" />
            </span>
            <span className="truncate">{process.env.NEXT_PUBLIC_APP_NAME ?? "My Service"}</span>
          </Link>
          <div className="flex items-center gap-2">
            {isAdmin && (
              <Link href={process.env.ADMIN_CENTRE_URL ?? "http://localhost:3001"} className="rounded-md px-2 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground sm:px-3">
                Admin console
              </Link>
            )}
            <span className="hidden max-w-44 truncate text-sm text-muted-foreground sm:block">{email}</span>
            <SignOutButton />
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-5xl px-4 sm:px-8">
        <nav aria-label="Account settings" className="flex gap-2 border-b">
          {links.map(({ label, href, section, icon: Icon }) => (
            <Link
              key={section}
              href={href}
              aria-current={activeSection === section ? "page" : undefined}
              className={cn(
                "-mb-px inline-flex items-center gap-2 border-b-2 px-3 py-4 text-sm font-medium",
                activeSection === section
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="size-4" />
              {label}
            </Link>
          ))}
        </nav>
        <main className="space-y-8 py-8 sm:py-10">{children}</main>
      </div>
    </div>
  );
}
