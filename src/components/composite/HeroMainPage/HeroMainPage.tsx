import useIsMobileOrTablet from "../../../resources/hooks/useIsMobileOrTablet";
import HeroMainPageDesktop from "./HeroMainPageDesktop";
import HeroMainPageMobile from "./HeroMainPageMobile";


function HeroMainPage() {
  const isMobileOrTablet = useIsMobileOrTablet(1280);

  return isMobileOrTablet ? <HeroMainPageMobile /> : <HeroMainPageDesktop />;
}

export default HeroMainPage;