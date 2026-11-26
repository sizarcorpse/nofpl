"use client";

import UniquePlayer from "@/components/player/unique-player/unique-player";
import type { UniquePlayer as UniquePlayerData } from "@/utils/type";
import { Masonry } from "react-plock";

const MASONRY_CONFIG = {
  columns: [1, 1, 1, 2, 3, 3, 4],
  gap: [4, 4, 8, 8, 8, 16, 16],
  media: [640, 768, 1024, 1280, 1536, 1920, 2560],
};

interface UniquePlayerGridProps {
  players: UniquePlayerData[];
}

const UniquePlayerGrid = (props: UniquePlayerGridProps) => {
  const { players } = props;

  return (
    <Masonry
      className="w-full lg:max-w-4xl xl:max-w-7xl 2xl:max-w-full"
      items={players}
      config={MASONRY_CONFIG}
      render={(player) => (
        <UniquePlayer key={player.player.id} player={player} />
      )}
    />
  );
};
export default UniquePlayerGrid;
