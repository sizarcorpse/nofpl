"use client";

import UniquePlayer from "@/components/player/unique-player/unique-player";
import type { UniquePlayer as UniquePlayerData } from "@/utils/type";
import { Masonry } from "react-plock";

const MASONRY_CONFIG = {
  columns: [1, 2, 3, 4],
  gap: [8, 8, 8, 8],
  media: [768, 1024, 1280, 1536],
};

interface UniquePlayerGridProps {
  players: UniquePlayerData[];
}

const UniquePlayerGrid = (props: UniquePlayerGridProps) => {
  const { players } = props;

  return (
    <Masonry
      className="w-full max-w-full md:max-w-3xl  lg:max-w-6xl xl:max-w-384"
      items={players}
      config={MASONRY_CONFIG}
      render={(player) => (
        <UniquePlayer key={player.player.id} player={player} />
      )}
    />
  );
};
export default UniquePlayerGrid;
