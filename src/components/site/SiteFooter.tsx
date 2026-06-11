import { MobileAppPromo } from "./MobileAppPromo";
import { Footer } from "./Footer";

/** Bottom of every public page (except the homepage, which arranges these
 * sections itself): the mobile-app promo followed by the footer. */
export function SiteFooter() {
  return (
    <>
      <MobileAppPromo />
      <Footer />
    </>
  );
}
