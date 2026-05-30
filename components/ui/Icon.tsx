import { clsx } from "clsx";
import type { SVGProps, ReactNode } from "react";

export type IconProps = Omit<SVGProps<SVGSVGElement>, "color"> & {
  size?: number;
  color?: string;
  className?: string;
  children?: ReactNode;
};

// Shared SVG wrapper for line-icons. 24x24 viewBox, 1.5 stroke, rounded caps,
// no fill. Defaults to the brand primary color via currentColor.
export function Icon({
  size = 24,
  color,
  className,
  children,
  ...rest
}: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color ?? "currentColor"}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={clsx("text-primary", className)}
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  );
}
