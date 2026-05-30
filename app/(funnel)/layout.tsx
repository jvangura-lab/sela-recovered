import { Header } from "@/components/wrapper/Header";
import { Footer } from "@/components/wrapper/Footer";
import { MembershipKeyboardToggle } from "@/components/lane/MembershipKeyboardToggle";
import { MembershipToastHost } from "@/components/lane/MembershipToastHost";
import { ReturningMemberBanner } from "@/components/lane/ReturningMemberBanner";

// SELA-NOTE: Phase 2.5c removed TopRightAffordance entirely. It used to render
// both the "Already a patient? Sign in" pill AND the "DEMO · MEMBER VIEW"
// badge that fires under the Shift+M / persona toggle. The sign-in link lives
// in wrapper/Header.tsx now; the member badge state was dropped along with
// the file (no other consumer needed it).

/**
 * Funnel wrapper layout. Wraps every route inside the (funnel) route group.
 * The marketing site at `/` lives outside this group and renders its own chrome.
 */
export default function FunnelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <MembershipKeyboardToggle />
      <MembershipToastHost />
      <Header />
      <ReturningMemberBanner />
      {/* `route-funnel` scopes the Sela booking-lane active restyle (see globals.css). */}
      <main id="main-content" className="route-funnel flex-1 flex flex-col">
        {children}
      </main>
      <Footer />
    </>
  );
}
