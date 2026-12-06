import logo from "../../../../public/brand/logo.svg";

/** Original vector artwork supplied by the project owner. */
export function BrandLogo() {
  return (
    <img
      className="brand-logo"
      src={logo}
      width={185}
      height={26}
      alt="Аптечка"
      draggable={false}
    />
  );
}
