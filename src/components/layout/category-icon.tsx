import { Blocks, LayoutGrid, Shirt, ShoppingBasket, Smartphone, Sofa, WashingMachine, type LucideIcon } from "lucide-react";

/** Category.icon sahəsindəki adlar → ikonlar. */
const icons: Record<string, LucideIcon> = {
  "shopping-basket": ShoppingBasket,
  smartphone: Smartphone,
  "washing-machine": WashingMachine,
  shirt: Shirt,
  sofa: Sofa,
  blocks: Blocks,
};

export function CategoryIcon({ name, className }: { name: string | null; className?: string }) {
  const Icon = (name && icons[name]) || LayoutGrid;
  return <Icon className={className} aria-hidden />;
}
