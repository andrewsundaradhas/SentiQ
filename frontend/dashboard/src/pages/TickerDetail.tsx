import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
    ArrowLeft,
    TrendingUp,
    Activity,
    Users,
    Clock,
    ExternalLink,
    Star,
} from 'lucide-react'
import { sentimentApi, analyticsApi } from '../services/api'
import { useWebSocket } from '../hooks/useWebSocket'
import SentimentBadge from '../components/SentimentBadge'
import SentimentChart from '../components/SentimentChart'

const TickerDetail = () => {
    const { symbol } = useParams<{ symbol: string }>()
    const [sentimentData, setSentimentData] = useState<any>(null)
    const [historyData, setHistoryData] = useState<any>(null)
    const [sources, setSources] = useState<any>(null)
    const [prediction, setPrediction] = useState<any>(null)
    const [loading, setLoading] = useState(true)

    const { isConnected, subscribe } = useWebSocket({
        onMessage: (message) => {
            if (message.type === 'sentiment_update' && message.ticker === symbol) {
                setSentimentData((prev: any) => ({ ...prev, ...message.data }))
            }
        },
    })

    useEffect(() => {
        const fetchData = async () => {
            if (!symbol) return

            try {
                setLoading(true)

                // Fetch all data in parallel
                const [sentiment, history, sourcesData, predictionData] = await Promise.all([
                    sentimentApi.getSentiment(symbol),
                    sentimentApi.getSentimentHistory(symbol, '24h'),
                    sentimentApi.getSources(symbol, 10),
                    analyticsApi.getPrediction(symbol, '24hr'),
                ])

                setSentimentData(sentiment)
                setHistoryData(history)
                setSources(sourcesData)
                setPrediction(predictionData)

                // Subscribe to real-time updates
                if (isConnected) {
                    subscribe([symbol])
                }
            } catch (error) {
                console.error('Failed to fetch ticker data:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [symbol, isConnected, subscribe])

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
        )
    }

    if (!sentimentData) {
        return (
            <div className="text-center py-12">
                <p className="text-neutral-400">Failed to load ticker data</p>
            </div>
        )
    }

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                    <Link
                        to="/"
                        className="p-2 hover:bg-dark-surface rounded-lg transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold font-mono">{symbol}</h1>
                        <p className="text-neutral-400">Real-time sentiment analysis</p>
                    </div>
                </div>
                <button className="btn-secondary">
                    <Star className="w-4 h-4 mr-2" />
                    Add to Watchlist
                </button>
            </div>

            {/* Current Sentiment Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="card">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="text-sm font-medium text-neutral-400">Current Sentiment</h3>
                        <TrendingUp className="w-5 h-5 text-neutral-500" />
                    </div>
                    <div className="mb-3">
                        <span className="text-4xl font-bold">{sentimentData.score.toFixed(2)}</span>
                    </div>
                    <SentimentBadge score={sentimentData.score} />
                </div>

                <div className="card">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="text-sm font-medium text-neutral-400">Confidence</h3>
                        <Activity className="w-5 h-5 text-neutral-500" />
                    </div>
                    <div className="mb-3">
                        <span className="text-4xl font-bold">
                            {(sentimentData.confidence * 100).toFixed(0)}%
                        </span>
                    </div>
                    <div className="w-full h-2 bg-dark-bg rounded-full overflow-hidden">
                        <div
                            className="h-full bg-blue-500"
                            style={{ width: `${sentimentData.confidence * 100}%` }}
                        ></div>
                    </div>
                </div>

                <div className="card">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="text-sm font-medium text-neutral-400">Volume</h3>
                        <Users className="w-5 h-5 text-neutral-500" />
                    </div>
                    <div className="mb-3">
                        <span className="text-4xl font-bold">
                            {(sentimentData.volume / 1000).toFixed(1)}K
                        </span>
                    </div>
                    <div className="flex items-center space-x-2">
                        <span className="text-sm text-neutral-400">
                            {sentimentData.volume_zscore.toFixed(1)}x normal
                        </span>
                    </div>
                </div>

                <div className="card">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="text-sm font-medium text-neutral-400">Last Updated</h3>
                        <Clock className="w-5 h-5 text-neutral-500" />
                    </div>
                    <div className="mb-3">
                        <span className="text-2xl font-bold">2m ago</span>
                    </div>
                    <div className="flex items-center space-x-2">
                        <div
                            className={`w-2 h-2 rounded-full ${isConnected ? 'bg-bullish-500 animate-pulse' : 'bg-bearish-500'
                                }`}
                        ></div>
                        <span className="text-sm text-neutral-400">
                            {isConnected ? 'Live updates' : 'Disconnected'}
                        </span>
                    </div>
                </div>
            </div>

            {/* Sentiment Timeline Chart */}
            <div className="card">
                <h2 className="text-xl font-bold mb-6">Sentiment Timeline (24h)</h2>
                {historyData && <SentimentChart data={historyData.data_points} />}
            </div>

            {/* Source Breakdown & Prediction */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Source Breakdown */}
                <div className="card">
                    <h2 className="text-xl font-bold mb-6">Sentiment by Source</h2>
                    <div className="space-y-4">
                        {Object.entries(sentimentData.breakdown).map(([source, score]: [string, any]) => (
                            <div key={source}>
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm font-medium capitalize">{source.replace('_', ' ')}</span>
                                    <span className="font-mono text-sm">
                                        {score > 0 ? '+' : ''}
                                        {score.toFixed(2)}
                                    </span>
                                </div>
                                <div className="w-full h-2 bg-dark-bg rounded-full overflow-hidden">
                                    <div
                                        className={`h-full ${score > 0 ? 'bg-bullish-500' : 'bg-bearish-500'
                                            }`}
                                        style={{
                                            width: `${Math.abs(score) * 100}%`,
                                            marginLeft: score < 0 ? `${100 - Math.abs(score) * 100}%` : '0',
                                        }}
                                    ></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* AI Prediction */}
                {prediction && (
                    <div className="card">
                        <h2 className="text-xl font-bold mb-6">AI Price Prediction (24h)</h2>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-4 bg-bullish-500/10 rounded-lg border border-bullish-500/30">
                                <span className="text-sm font-medium">Probability Up (2%+)</span>
                                <span className="text-2xl font-bold text-bullish-400">
                                    {(prediction.probability_up * 100).toFixed(0)}%
                                </span>
                            </div>
                            <div className="flex items-center justify-between p-4 bg-bearish-500/10 rounded-lg border border-bearish-500/30">
                                <span className="text-sm font-medium">Probability Down (2%+)</span>
                                <span className="text-2xl font-bold text-bearish-400">
                                    {(prediction.probability_down * 100).toFixed(0)}%
                                </span>
                            </div>
                            <div className="p-4 bg-dark-bg rounded-lg">
                                <h3 className="text-sm font-medium text-neutral-400 mb-2">Key Factors</h3>
                                <ul className="space-y-2">
                                    {prediction.factors.map((factor: any, idx: number) => (
                                        <li key={idx} className="text-sm flex items-start space-x-2">
                                            <span className="text-blue-400">•</span>
                                            <span>{factor.factor}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Top Driving Posts */}
            {sources && (
                <div className="card">
                    <h2 className="text-xl font-bold mb-6">Top Driving Posts</h2>
                    <div className="space-y-4">
                        {sources.sources.map((source: any) => (
                            <div
                                key={source.id}
                                className="p-4 bg-dark-bg rounded-lg border border-dark-border hover:border-neutral-600 transition-colors"
                            >
                                <div className="flex items-start justify-between mb-2">
                                    <div className="flex items-center space-x-3">
                                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-sm font-bold">
                                            {source.author.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="font-medium">{source.author}</p>
                                            <p className="text-xs text-neutral-400 capitalize">{source.source}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        {source.author_credibility && (
                                            <span className="text-xs px-2 py-1 bg-blue-500/20 text-blue-400 rounded-full border border-blue-500/30">
                                                Credibility: {source.author_credibility}
                                            </span>
                                        )}
                                        <SentimentBadge score={source.sentiment} size="sm" showLabel={false} />
                                    </div>
                                </div>
                                <p className="text-neutral-300 mb-3">{source.text}</p>
                                {source.engagement && (
                                    <div className="flex items-center space-x-4 text-sm text-neutral-400">
                                        <span>❤️ {(source.engagement.likes / 1000).toFixed(1)}K</span>
                                        <span>🔄 {(source.engagement.retweets / 1000).toFixed(1)}K</span>
                                        <span>💬 {(source.engagement.comments / 1000).toFixed(1)}K</span>
                                        {source.url && (
                                            <a
                                                href={source.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="ml-auto text-blue-400 hover:text-blue-300 flex items-center space-x-1"
                                            >
                                                <span>View</span>
                                                <ExternalLink className="w-3 h-3" />
                                            </a>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}

export default TickerDetail
