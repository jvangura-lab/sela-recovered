import { Icon, type IconProps } from "@/components/ui/Icon";

export function Drop(props: IconProps) {
  return (
    <Icon {...props}>
      {/* Teardrop outline */}
      <path d="M12 3 C 16 9 18 12 18 15 a 6 6 0 0 1 -12 0 c 0 -3 2 -6 6 -12 Z" />
      {/* Inner highlight */}
      <path d="M10 16 a 3 3 0 0 0 3 -3" />
    </Icon>
  );
}
