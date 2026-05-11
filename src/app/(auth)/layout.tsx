import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center bg-gradient-to-br from-primary/10 via-background to-muted/40 p-6">
      <Link
        href="/"
        className="absolute left-6 top-6 text-sm font-semibold tracking-tight text-foreground"
      >
        School Repo
      </Link>
      <div className="w-full max-w-md">{children}</div>
    </div>
  );
}
