import useIsMobileOrTablet from "../../../resources/hooks/useIsMobileOrTablet";
import HeaderDesktop from "./HeaderDesktop";
import HeaderMobile from "./HeaderMobile";

function Header() {
  const isMobileOrTablet = useIsMobileOrTablet(1024);

  return isMobileOrTablet ? <HeaderMobile /> : <HeaderDesktop />;
}

export default Header;