import Header from "@/components/header/header";
import type { ReactNode } from "react";

export default function TeamsLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <>
      <Header />
      {children}
    </>
  );
}
