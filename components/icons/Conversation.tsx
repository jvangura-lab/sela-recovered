import { Icon, type IconProps } from "@/components/ui/Icon";

export function Conversation(props: IconProps) {
  return (
    <Icon {...props}>
      {/* Back bubble, upper-left, with a small tail pointing down-left. */}
      <path d="M14.5 4 H6.5 a2 2 0 0 0 -2 2 v4.5 a2 2 0 0 0 2 2 H8 v2.2 l2.4 -2.2 H14.5 a2 2 0 0 0 2 -2 V6 a2 2 0 0 0 -2 -2 Z" />
      {/* Front bubble, lower-right, slightly larger, with tail pointing down-right.
          The two bubbles overlap by ~1.5 units at the join, suggesting dialogue. */}
      <path d="M10 11 H17.5 a2 2 0 0 1 2 2 v4.5 a2 2 0 0 1 -2 2 H16 v2.2 l-2.4 -2.2 H10 a2 2 0 0 1 -2 -2 V13 a2 2 0 0 1 2 -2 Z" />
    </Icon>
  );
}
