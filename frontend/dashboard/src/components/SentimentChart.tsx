import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'

interface SentimentChartProps {
    data: Array<{
        timestamp: string
        score: number
        volume: number
    }>
}

const SentimentChart = ({ data }: SentimentChartProps) => {
    // Format data for chart
    const chartData = data.map((point) => ({
        ...point,
        time: new Date(point.timestamp).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
        }),
    }))

    // Custom tooltip
    const CustomTooltip = ({ active, payload }: any) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload
            return (
                <div className="bg-dark-surface border border-dark-border rounded-lg p-3 shadow-lg">
                    <p className="text-sm text-neutral-400 mb-1">{data.time}</p>
                    <p className="text-lg font-bold">
                        Score: {data.score > 0 ? '+' : ''}
                        {data.score.toFixed(2)}
                    </p>
                    <p className="text-sm text-neutral-400">Volume: {data.volume}</p>
                </div>
            )
        }
        return null
    }

    // Determine line color based on sentiment
    const getLineColor = (score: number) => {
        if (score > 0.2) return '#10B981' // Bullish green
        if (score < -0.2) return '#EF4444' // Bearish red
        return '#6B7280' // Neutral gray
    }

    return (
        <div className="w-full h-80">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis
                        dataKey="time"
                        stroke="#9CA3AF"
                        style={{ fontSize: '12px' }}
                    />
                    <YAxis
                        stroke="#9CA3AF"
                        style={{ fontSize: '12px' }}
                        domain={[-1, 1]}
                        ticks={[-1, -0.5, 0, 0.5, 1]}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <ReferenceLine y={0} stroke="#6B7280" strokeDasharray="3 3" />
                    <ReferenceLine y={0.2} stroke="#10B981" strokeDasharray="2 2" opacity={0.3} />
                    <ReferenceLine y={-0.2} stroke="#EF4444" strokeDasharray="2 2" opacity={0.3} />
                    <Line
                        type="monotone"
                        dataKey="score"
                        stroke="#3B82F6"
                        strokeWidth={2}
                        dot={{ fill: '#3B82F6', r: 3 }}
                        activeDot={{ r: 5 }}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    )
}

export default SentimentChart
