import IconByKey from "@/components/IconByKey";
import type { StackItemData } from "@/lib/types";

export default function StackBadge({ name, icon }: StackItemData) {
  return (
    <li className="flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-sm hover:border-accent hover:text-accent-text">
      <IconByKey name={icon} className="h-4 w-4 text-accent-text" />
      {name}
    </li>
  );
}
