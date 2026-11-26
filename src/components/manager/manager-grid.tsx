"use client";

import Manager from "@/components/manager/manager-card/manager";
import type { Team } from "@/utils/type";
import { Masonry } from "react-plock";

const MASONRY_CONFIG = {
  columns: [1, 2, 3, 4],
  gap: [8, 8, 8, 8],
  media: [768, 1024, 1280, 1536],
};

interface ManagerGridProps {
  teams: Team[];
}

const ManagerGrid = (props: ManagerGridProps) => {
  const { teams } = props;

  return (
    <Masonry
      className="w-full max-w-full md:max-w-3xl  lg:max-w-6xl xl:max-w-384"
      items={teams}
      config={MASONRY_CONFIG}
      render={(team) => <Manager key={team.manager.entry} team={team} />}
    />
  );
};

export default ManagerGrid;
