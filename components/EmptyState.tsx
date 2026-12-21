import Link from "next/link";
import { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

type Props = {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel: string;
  actionHref: string;
};

const EmptyState = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionHref,
}: Props) => (
  <div className="flex w-full flex-col items-center justify-center gap-4 px-4 py-20 text-center">
    <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
      <Icon className="h-8 w-8" />
    </span>
    <div>
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">
        {description}
      </p>
    </div>
    <Button asChild>
      <Link href={actionHref}>{actionLabel}</Link>
    </Button>
  </div>
);

export default EmptyState;
