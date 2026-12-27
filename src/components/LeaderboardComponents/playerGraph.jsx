import {
    CartesianGrid,
    Line,
    LineChart,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer
} from "recharts";

export default function PlayerGraph({ graphData, timePeriod }) {

    return (
        <>
        {timePeriod === "season" &&
        <ResponsiveContainer width="100%" height={250}>
            <LineChart data={graphData}>
                <CartesianGrid strokeDasharray="5 5" />

                <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11 }}
                />

                <YAxis
                    domain={["dataMin-10", "dataMax+10"]}
                    width={50}
                />

                <Tooltip />

                <Line
                    type="monotone"
                    dataKey="rating"
                    name="Rating"
                    stroke="#1c7448"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                    activeDot={{ r: 5 }}
                />
            </LineChart>
        </ResponsiveContainer>}

        {
            timePeriod === "allTime" &&
            <ResponsiveContainer width="100%" height={250}>
                <LineChart data={graphData}>
                    <CartesianGrid strokeDasharray="5 5" />

                    <XAxis
                        dataKey="date"
                        tick={{ fontSize: 11 }}
                    />

                    <YAxis
                        domain={["dataMin-10", "dataMax+10"]}
                        width={50}
                    />

                    <Tooltip />

                    <Line
                        type="monotone"
                        dataKey="rating"
                        name="Rating"
                        stroke="#1c7448"
                        strokeWidth={2}
                        dot={{ r: 1 }}
                        activeDot={{ r: 5 }}
                    />
                </LineChart>
            </ResponsiveContainer>
        }


        </>
    );
}