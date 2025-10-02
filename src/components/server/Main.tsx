import { cn } from "@/lib/utils";

export function Main({ className, children, ...props }: React.ComponentProps<"main">) {
  return (
    <main className={cn("max-w-[1500px] mx-auto px-4 py-8", className)} {...props}>
      {children}
    </main>
  );
}
