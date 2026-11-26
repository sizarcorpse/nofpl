import Manager from "@/components/manager/manager-card/manager";
import type { Team } from "@/utils/type";

interface ManagerGridProps {
  teams: Team[];
}

const ManagerGrid = async (props: ManagerGridProps) => {
  const { teams } = props;

  return (
    <div
      id="teams"
      className="w-full grid grid-cols-1 gap-2 justify-items-center max-w-96 pt-32 lg:pt-20 lg:grid-cols-2 lg:max-w-full xl:grid-cols-3  2xl:grid-cols-4"
    >
      {teams.map((team) => (
        <Manager key={team.manager.entry} team={team} />
      ))}
    </div>
  );
};

export default ManagerGrid;
