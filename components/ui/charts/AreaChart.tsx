import LineChart from "./LineChart";

type AreaChartProps = Omit<React.ComponentProps<typeof LineChart>, "area">;

/** A LineChart with the area under each series filled. */
export default function AreaChart(props: AreaChartProps) {
  return <LineChart {...props} area />;
}
