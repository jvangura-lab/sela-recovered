import { Icon, type IconProps } from "@/components/ui/Icon";

export function QuestionMark(props: IconProps) {
  return (
    <Icon {...props}>
      {/* Outer ring */}
      <circle cx="12" cy="12" r="9" />
      {/* Question mark stem + hook */}
      <path d="M9 9.5 a3 3 0 0 1 6 0 c 0 1.5 -1 2 -2 2.5 c -0.6 0.3 -1 0.8 -1 1.5" />
      {/* Dot */}
      <circle cx="12" cy="16.5" r="0.6" fill="currentColor" stroke="none" />
    </Icon>
  );
}
