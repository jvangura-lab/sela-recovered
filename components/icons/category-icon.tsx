import type { ComponentType } from "react";
import type { IconProps } from "@/components/ui/Icon";
import { Syringe } from "@/components/icons/Syringe";
import { Sparkles } from "@/components/icons/Sparkles";
import { Wave } from "@/components/icons/Wave";
import { Body } from "@/components/icons/Body";
import { Drop } from "@/components/icons/Drop";
import { Face } from "@/components/icons/Face";
import { Bust } from "@/components/icons/Bust";
import { QuestionMark } from "@/components/icons/QuestionMark";
import type { IconName } from "@/lib/catalog";

const ICONS: Record<IconName, ComponentType<IconProps>> = {
  syringe: Syringe,
  sparkles: Sparkles,
  wave: Wave,
  body: Body,
  drop: Drop,
  face: Face,
  bust: Bust,
  question: QuestionMark,
};

export function getCategoryIcon(name: IconName): ComponentType<IconProps> {
  return ICONS[name];
}
