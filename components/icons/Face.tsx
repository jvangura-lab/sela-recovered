import { Icon, type IconProps } from "@/components/ui/Icon";

/**
 * Side-profile silhouette: forehead → nose bridge → nose tip → upper lip →
 * lower lip → chin → jawline → neck. No eye or mouth dot, pure contour so
 * the glyph reads as a face profile rather than a smiley emoticon.
 */
export function Face(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M15 3.5
               C 12 3.5 9.5 5.5 9.5 9
               C 9.5 10 8.5 10.5 8 11.5
               C 7.5 12.5 8 13 8.5 13
               L 9 13
               C 9 14 9 15 10 15.5
               L 10 17
               C 10 18 10.5 18.5 11.5 18.5
               L 12 18.5
               L 12 21" />
    </Icon>
  );
}
