import { Icon, type IconProps } from "@/components/ui/Icon";

export function CalendarCheck(props: IconProps) {
  return (
    <Icon {...props}>
      {/* Calendar body */}
      <rect x="3.5" y="5" width="17" height="15" rx="2" />
      {/* Hangers */}
      <path d="M8 3v4" />
      <path d="M16 3v4" />
      {/* Top divider */}
      <path d="M3.5 9.5h17" />
      {/* Check mark inside */}
      <path d="M9 14.5l2 2 4-4" />
    </Icon>
  );
}
