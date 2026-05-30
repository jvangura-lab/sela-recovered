import { Icon, type IconProps } from "@/components/ui/Icon";

export function Compass(props: IconProps) {
  return (
    <Icon {...props}>
      {/* Outer ring */}
      <circle cx="12" cy="12" r="9" />
      {/* Needle: a thin lozenge with the long tip pointing northeast and
          a balancing short tip to the southwest. The pivot waist sits on
          the dial center so the shape reads as a compass needle even at
          16-24px. */}
      <path d="M16.8 7.2 L13.3 13.3 L7.2 16.8 L10.7 10.7 Z" />
      {/* Center pivot dot */}
      <circle cx="12" cy="12" r="0.6" fill="currentColor" stroke="none" />
    </Icon>
  );
}
