import Header from "@/components/header/header";
import type { ReactNode } from "react";

export default function PlayersLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <>
      <Header showPlayerControls />
      {children}
    </>
  );
}
