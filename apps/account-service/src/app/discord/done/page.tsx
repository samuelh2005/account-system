import { Button } from "@account-system/ui/components/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@account-system/ui/components/card";

export default async function Done({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const failed = !!(await searchParams).error;
  return (
    <main className="grid min-h-screen place-items-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>{failed ? "Couldn't update Discord" : "Discord is up to date"}</CardTitle>
          <CardDescription>
            {failed
              ? "We couldn't sync your role. Try again, and make sure you approve all permissions on the Discord screen."
              : "Your roles are linked. Go back to Discord and your role will be applied."}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex gap-2">
          <Button asChild><a href="https://discord.com/channels/@me">Open Discord</a></Button>
          {failed && <Button asChild variant="outline"><a href="/discord/verify">Try again</a></Button>}
        </CardContent>
      </Card>
    </main>
  );
}
