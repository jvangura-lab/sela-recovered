import { Icon, type IconProps } from "@/components/ui/Icon";

export function Sparkles(props: IconProps) {
  return (
    <Icon {...props}>
      {/* Large four-point sparkle */}
      <path d="M12 4 L13.5 10.5 L20 12 L13.5 13.5 L12 20 L10.5 13.5 L4 12 L10.5 10.5 Z" />
      {/* Small accent sparkle, top-right */}
      <path d="M18.5 5.5 L19 7 L20.5 7.5 L19 8 L18.5 9.5 L18 8 L16.5 7.5 L18 7 Z" />
    </Icon>
  );
}
