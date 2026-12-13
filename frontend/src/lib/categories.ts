import type { LucideIcon } from "lucide-react";
import { Castle, Home, Mountain, Palmtree, Tent, Trees, Waves, Sparkles, Flame, Droplets, Sailboat, Sprout, Building2 } from "lucide-react";

export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Trending: Flame, Beachfront: Palmtree, Cabins: Tent, "Amazing views": Mountain, Countryside: Sprout,
  "Tiny homes": Home, Design: Building2, Lakefront: Droplets, Islands: Sailboat, Castles: Castle, Surfing: Waves,
  Treehouses: Trees, Luxe: Sparkles,
};
