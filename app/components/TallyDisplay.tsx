import { Badge } from "~/components/ui/badge";
import TallyGroup from "~/components/TallyGroup";

interface Props {
  wins: number;
  pendingWins: number;
  color: "yellow" | "pink" | "white" | "black";
}

export default function TallyDisplay({ wins, pendingWins, color }: Props) {
  const completeGroups = Math.floor(wins / 5);
  const remainder = (wins % 5) as 0 | 1 | 2 | 3 | 4;

  const groups: Array<{ count: 1 | 2 | 3 | 4 | 5; faded: boolean }> = [
    ...Array.from({ length: completeGroups }, () => ({
      count: 5 as const,
      faded: false,
    })),
    ...(remainder > 0
      ? [{ count: remainder as 1 | 2 | 3 | 4, faded: false }]
      : []),
    ...(pendingWins > 0
      ? [
          {
            count: Math.min(remainder + 1 || 1, 5) as 1 | 2 | 3 | 4 | 5,
            faded: true,
          },
        ]
      : []),
  ];

  return (
    <div className="flex flex-col items-start gap-3">
      <div className="flex flex-wrap gap-3">
        {groups.map((g, i) => (
          <TallyGroup key={i} count={g.count} color={color} faded={g.faded} />
        ))}
        {groups.length === 0 && (
          <span className="font-black uppercase opacity-30 text-lg">
            No wins yet
          </span>
        )}
      </div>
      <Badge
        variant={"ghost"}
        className="text-xl font-black px-2 py-1 leading-none"
      >
        {wins} win{wins > 1 ? "s" : ""}
      </Badge>
    </div>
  );
}
