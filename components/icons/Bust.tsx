import { Icon, type IconProps } from "@/components/ui/Icon";

/**
 * Abstract bust glyph: shoulders curve outward at the top, with two gentle
 * scallop curves below the neckline suggesting a chest contour. Tasteful
 * abstraction, clearly distinguishable from the Body icon (which has a
 * head and full figure) without being anatomically explicit.
 */
export function Bust(props: IconProps) {
  return (
    <Icon {...props}>
      {/* Shoulders, wide gentle curve across the top */}
      <path d="M3 9 C 6 6 9 6 12 8 C 15 6 18 6 21 9" />
      {/* Neckline, V-shape suggestion */}
      <path d="M10 9 L 12 11 L 14 9" />
      {/* Left chest scallop */}
      <path d="M6 13 C 7.5 16 10.5 16 12 13.5" />
      {/* Right chest scallop */}
      <path d="M12 13.5 C 13.5 16 16.5 16 18 13" />
      {/* Lower edge / waist line */}
      <path d="M5 17 L 19 17" />
    </Icon>
  );
}
