import { Icon, type IconProps } from "@/components/ui/Icon";

export function Wave(props: IconProps) {
  return (
    <Icon {...props}>
      {/* Three stacked sine-curve light pulses */}
      <path d="M3 8 Q 7.5 4 12 8 T 21 8" />
      <path d="M3 12 Q 7.5 8 12 12 T 21 12" />
      <path d="M3 16 Q 7.5 12 12 16 T 21 16" />
    </Icon>
  );
}
