import { Icon, type IconProps } from "@/components/ui/Icon";

export function Body(props: IconProps) {
  return (
    <Icon {...props}>
      {/* Head */}
      <circle cx="12" cy="5.5" r="2.5" />
      {/* Torso + shoulders + arms */}
      <path d="M6 12 L8 10 a3 3 0 0 1 2 -1 h4 a3 3 0 0 1 2 1 L18 12" />
      <path d="M9 9 L9 15" />
      <path d="M15 9 L15 15" />
      {/* Hips/legs hint */}
      <path d="M10 15 L9 21" />
      <path d="M14 15 L15 21" />
    </Icon>
  );
}
