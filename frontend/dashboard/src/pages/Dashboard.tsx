import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, ArrowDownRight, Activity, AlertCircle } from 'lucide-react'
import { sentimentApi, MarketOverview, SentimentScore } from '../services/api'
import { useWebSocket } from '../hooks/useWebSocket'
import SentimentBadge from '../components/SentimentBadge'

const Dashboard = () => {
    const [marketOverview, setMarketOverview] = useState<MarketOverview | null>(null)
    const [watchlist, setWatchlist] = useState<SentimentScore[]>([])
    const [loading, setLoading] = useState(true)

    const { isConnected, lastMessage, subscribe } = useWebSocket({
        onMessage: (message) => {
            console.log('WebSocket message:', message)
            // Update watchlist when sentiment updates arrive
            if (message.type === 'sentiment_update' && message.ticker) {
                setWatchlist((prev) =>
                    prev.map((item) =>
                        item.ticker === message.ticker
                            ? { ...item, ...message.data }
                            : item
                    )
                )
            }
        },
    })

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true)

                // Fetch market overview
                const overview = await sentimentApi.getMarketOverview()
                setMarketOverview(overview)

                // Fetch watchlist tickers (mock data for now)
                const tickers = ['AAPL', 'TSLA', 'NVDA', 'MSFT', 'GOOGL', 'AMZN', 'META', 'AMD']
                const watchlistData = await Promise.all(
                    tickers.map((ticker) => sentimentApi.getSentiment(ticker))
                )
                setWatchlist(watchlistData)

                // Subscribe to real-time updates
                if (isConnected) {
                    subscribe(tickers)
                }
            } catch (error) {
                console.error('Failed to fetch dashboard data:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [isConnected, subscribe])

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
        )
    }

    return (
        <div className="space-y-8 animate-fade-in">
            {/* WebSocket Status */}
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold">Market Dashboard</h1>
                <div className="flex items-center space-x-2">
                    <div
                        className={`w-2 h-2 rounded-full ${isConnected ? 'bg-bullish-500 animate-pulse' : 'bg-bearish-500'
                            }`}
                    ></div>
                    <span className="text-sm text-neutral-400">
                        {isConnected ? 'Live' : 'Disconnected'}
                    </span>
                </div>
            </div>

            {/* Market Overview */}
            {marketOverview && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="card">
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="text-sm font-medium text-neutral-400">S&P 500 Sentiment</h3>
                            <Activity className="w-5 h-5 text-neutral-500" />
                        </div>
                        <div className="flex items-baseline space-x-2">
                            <span className="text-3xl font-bold">
                                {marketOverview.sp500_sentiment > 0 ? '+' : ''}
                                {marketOverview.sp500_sentiment.toFixed(2)}
                            </span>
                            <SentimentBadge score={marketOverview.sp500_sentiment} size="sm" showLabel={false} />
                        </div>
                    </div>

                    <div className="card">
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="text-sm font-medium text-neutral-400">NASDAQ Sentiment</h3>
                            <Activity className="w-5 h-5 text-neutral-500" />
                        </div>
                        <div className="flex items-baseline space-x-2">
                            <span className="text-3xl font-bold">
                                {marketOverview.nasdaq_sentiment > 0 ? '+' : ''}
                                {marketOverview.nasdaq_sentiment.toFixed(2)}
                            </span>
                            <SentimentBadge score={marketOverview.nasdaq_sentiment} size="sm" showLabel={false} />
                        </div>
                    </div>

                    <div className="card">
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="text-sm font-medium text-neutral-400">Fear & Greed Index</h3>
                            <AlertCircle className="w-5 h-5 text-neutral-500" />
                        </div>
                        <div className="flex items-baseline space-x-2">
                            <span className="text-3xl font-bold">{marketOverview.fear_greed_index}</span>
                            <span className="text-sm text-neutral-400">
                                {marketOverview.fear_greed_index > 60 ? 'Greed' : marketOverview.fear_greed_index < 40 ? 'Fear' : 'Neutral'}
                            </span>
                        </div>
                    </div>
                </div>
            )}

            {/* Watchlist */}
            <div className="card">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold">Your Watchlist</h2>
                    <button className="btn-secondary text-sm">+ Add Ticker</button>
                </div>

                <div className="overflow-x-auto custom-scrollbar">
                    <table className="w-full">
                        <thead>
                            <tr className="text-left text-sm text-neutral-400 border-b border-dark-border">
                                <th className="pb-3 font-medium">Ticker</th>
                                <th className="pb-3 font-medium">Sentiment</th>
                                <th className="pb-3 font-medium">Change (24h)</th>
                                <th className="pb-3 font-medium">Volume</th>
                                <th className="pb-3 font-medium">Confidence</th>
                                <th className="pb-3 font-medium">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-dark-border">
                            {watchlist.map((item) => {
                                const change = Math.random() * 0.4 - 0.2 // Mock change
                                const volumeMultiplier = item.volume_zscore

                                return (
                                    <tr key={item.ticker} className="hover:bg-dark-bg transition-colors">
                                        <td className="py-4">
                                            <Link
                                                to={`/ticker/${item.ticker}`}
                                                className="font-mono font-semibold text-lg hover:text-blue-400 transition-colors"
                                            >
                                                {item.ticker}
                                            </Link>
                                        </td>
                                        <td className="py-4">
                                            <SentimentBadge score={item.score} />
                                        </td>
                                        <td className="py-4">
                                            <div className="flex items-center space-x-1">
                                                {change > 0 ? (
                                                    <ArrowUpRight className="w-4 h-4 text-bullish-500" />
                                                ) : (
                                                    <ArrowDownRight className="w-4 h-4 text-bearish-500" />
                                                )}
                                                <span
                                                    className={`font-mono ${change > 0 ? 'text-bullish-500' : 'text-bearish-500'
                                                        }`}
                                                >
                                                    {change > 0 ? '+' : ''}
                                                    {change.toFixed(2)}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="py-4">
                                            <div className="flex items-center space-x-2">
                                                <span className="font-mono">{item.volume.toLocaleString()}</span>
                                                {volumeMultiplier > 2 && (
                                                    <span className="text-xs px-2 py-0.5 bg-bearish-500/20 text-bearish-400 rounded-full border border-bearish-500/30">
                                                        {volumeMultiplier.toFixed(1)}x
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="py-4">
                                            <div className="flex items-center space-x-2">
                                                <div className="w-24 h-2 bg-dark-bg rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full bg-blue-500"
                                                        style={{ width: `${item.confidence * 100}%` }}
                                                    ></div>
                                                </div>
                                                <span className="text-sm text-neutral-400">
                                                    {(item.confidence * 100).toFixed(0)}%
                                                </span>
                                            </div>
                                        </td>
                                        <td className="py-4">
                                            <Link
                                                to={`/ticker/${item.ticker}`}
                                                className="text-blue-400 hover:text-blue-300 text-sm font-medium"
                                            >
                                                View Details →
                                            </Link>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Top Sectors */}
            {marketOverview && (
                <div className="card">
                    <h2 className="text-xl font-bold mb-6">Top Sectors by Sentiment</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {marketOverview.top_sectors.map((sector) => (
                            <div
                                key={sector.sector}
                                className="p-4 bg-dark-bg rounded-lg border border-dark-border"
                            >
                                <h3 className="font-medium mb-2">{sector.sector}</h3>
                                <SentimentBadge score={sector.sentiment} />
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}

export default Dashboard
