import { LineChart, Line, XAxis, YAxis, CartesianGrid } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from "~/components/ui/chart";

interface DataPoint { session: number; [name: string]: number; }
interface Props {
  data: DataPoint[];
  players: Array<{ name: string; color: string }>;
}

export default function WinRateLineChart({ data, players }: Props) {
  const config: ChartConfig = Object.fromEntries(
    players.map((p) => [p.name, { label: p.name, color: p.color }])
  );

  return (
    <ChartContainer config={config} className="h-[220px] w-full">
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="4 4" stroke="rgba(255,255,255,0.1)" />
        <XAxis dataKey="session" tick={{ fill: "#fff", fontWeight: 700, fontSize: 11 }} />
        <YAxis tick={{ fill: "#fff", fontWeight: 700, fontSize: 11 }} unit="%" domain={[0, 100]} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        {players.map((p) => (
          <Line
            key={p.name}
            type="linear"
            dataKey={p.name}
            stroke={`var(--color-${p.name.replace(/\s+/g, "-")})`}
            strokeWidth={4}
            dot={{ r: 5, stroke: "#000", strokeWidth: 2 }}
          />
        ))}
      </LineChart>
    </ChartContainer>
  );
}
