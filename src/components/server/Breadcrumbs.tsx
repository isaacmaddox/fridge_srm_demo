import Link from "next/link";
import React from "react";

export function Breadcrumbs({ children }: React.PropsWithChildren) {
  const numChildren = React.Children.count(children);

  return (
    <ul className="flex flex-wrap gap-y-1 mb-6">
      {React.Children.map(children, (child, idx) => {
        if (idx < numChildren - 1) {
          return child;
        } else if (React.isValidElement(child)) {
          return React.cloneElement(child, { isLast: true, ...(child.props || {}) } as React.ComponentProps<typeof Crumb>);
        }
      })}
    </ul>
  );
}

interface CrumbProps extends React.PropsWithChildren {
  isLast?: boolean;
  href: string;
}

export function Crumb({ children, href, isLast }: CrumbProps) {
  const liClassName = !isLast
    ? "text-muted-foreground after:content-['/'] after:text-inherit after:mx-4"
    : "text-primary-text starting:opacity-0 starting:-translate-x-8 transition-all";

  return (
    <li className={liClassName}>
      <Link href={href} className="hover:underline underline-offset-2">
        {children}
      </Link>
    </li>
  );
}
