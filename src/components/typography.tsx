import { cn } from "@/lib/utils";
import { cva, VariantProps } from "class-variance-authority";

const headingVariants = cva("leading-tight text-foreground", {
  variants: {
    as: {
      h1: "text-4xl font-extrabold tracking-tight",
      h2: "text-2xl font-semibold tracking-tight",
      h3: "text-xl font-medium tracking-tight",
    },
  },
});

type HeadingProps = React.ComponentProps<"h1"> & VariantProps<typeof headingVariants>;

export function Heading({ as, className, ...h1Props }: HeadingProps) {
  const Cmp = as ?? "h1";

  return <Cmp className={cn(headingVariants({ as }), className)} {...h1Props} />;
}
