import { Icon, type IconProps } from "@/components/ui/Icon";

/**
 * Abstract syringe glyph. Reads as: a cylindrical barrel held diagonally,
 * with a plunger tab perpendicular at the upper-right end and a needle
 * extending out the lower-left end. Built to scan as "injection device"
 * rather than "pencil" at icon-tile sizes (~28px).
 */
export function Syringe(props: IconProps) {
  return (
    <Icon {...props}>
      {/* Plunger thumb-tab (perpendicular to the barrel, upper-right) */}
      <path d="M16.5 4.5 L19.5 7.5" />
      {/* Plunger stem entering the barrel */}
      <path d="M17 6 L15.2 7.8" />
      {/* Barrel, wider stroked rectangle along the diagonal */}
      <path d="M16 8.5 L8.5 16 a1.5 1.5 0 0 0 0 2.12 l 0 0 a1.5 1.5 0 0 0 2.12 0 L18.12 10.62 Z" />
      {/* Tick marks on the barrel */}
      <path d="M13.5 11 L14.5 12" />
      <path d="M11.5 13 L12.5 14" />
      {/* Needle */}
      <path d="M7.5 17 L5 19.5" />
      {/* Needle hub */}
      <path d="M7 16.5 L8 17.5" />
    </Icon>
  );
}
