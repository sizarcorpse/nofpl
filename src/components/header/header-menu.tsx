import Link from "next/link";

const HeaderMenu = () => {
  return (
    <nav className="flex gap-2 sticky top-0 z-10 bg-background/80 py-2 backdrop-blur-md px-4 lg:px-0">
      <Link
        href="/"
        className="text-xs text-foreground/50 p-0 hover:text-foreground"
      >
        Home
      </Link>
      <Link
        href="/analytic"
        className="text-xs text-foreground/50 p-0 hover:text-foreground"
      >
        Analytics
      </Link>
      <Link
        href="/players"
        className="text-xs text-foreground/50 p-0 hover:text-foreground"
      >
        Players
      </Link>
      <Link
        href="/teams"
        className="text-xs text-foreground/50 p-0 hover:text-foreground"
      >
        Teams
      </Link>
    </nav>
  );
};

export default HeaderMenu;
