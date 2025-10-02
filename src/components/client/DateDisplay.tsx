"use client";

import { useEffect, useState } from "react";
import { Skeleton } from "../ui/skeleton";

interface DateDisplayProps extends React.ComponentProps<"span"> {
  date: Date;
  showTime?: boolean;
}

export function DateDisplay({ date, showTime, ...props }: DateDisplayProps) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return <Skeleton className="h-[5px] w-[85px] align-middle" />;
  }

  return (
    <span {...props}>
      {showTime
        ? date.toLocaleTimeString("en-US", {
            day: "2-digit",
            month: "2-digit",
            year: date.getFullYear() !== new Date().getFullYear() ? "2-digit" : undefined,
          })
        : date.toLocaleDateString("en-US")}
    </span>
  );
}
