import { useState, useEffect } from 'react'
import { Upload, TrendingUp, AlertTriangle, Target } from 'lucide-react'
import { portfolioApi } from '../services/api'
import SentimentBadge from '../components/SentimentBadge'

const Portfolio = () => {
    const [portfolioSentiment, setPortfolioSentiment] = useState<any>(null)
    const [risk, setRisk] = useState<any>(null)
    const [optimization, setOptimization] = useState<any>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true)
                const [sentiment, riskData, optimizationData] = await Promise.all([
                    portfolioApi.getPortfolioSentiment(),
                    portfolioApi.getRisk(),
                    portfolioApi.getOptimization(),
                ])
                setPortfolioSentiment(sentiment)
                setRisk(riskData)
                setOptimization(optimizationData)
            } catch (error) {
                console.error('Failed to fetch portfolio data:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [])

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
        )
    }

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Portfolio Analysis</h1>
                    <p className="text-neutral-400 mt-1">
                        Sentiment-based portfolio insights and risk metrics
                    </p>
                </div>
                <button className="btn-primary">
                    <Upload className="w-5 h-5 mr-2" />
                    Import Portfolio
                </button>
            </div>

            {/* Portfolio Overview */}
            {portfolioSentiment && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="card">
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="text-sm font-medium text-neutral-400">Total Value</h3>
                            <TrendingUp className="w-5 h-5 text-neutral-500" />
                        </div>
                        <p className="text-3xl font-bold mb-2">
                            ${(portfolioSentiment.total_value / 1000000).toFixed(2)}M
                        </p>
                    </div>

                    <div className="card">
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="text-sm font-medium text-neutral-400">
                                Weighted Sentiment
                            </h3>
                            <Target className="w-5 h-5 text-neutral-500" />
                        </div>
                        <div className="mb-2">
                            <span className="text-3xl font-bold">
                                {portfolioSentiment.weighted_sentiment.toFixed(2)}
                            </span>
                        </div>
                        <SentimentBadge score={portfolioSentiment.weighted_sentiment} />
                    </div>

                    <div className="card">
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="text-sm font-medium text-neutral-400">Risk Level</h3>
                            <AlertTriangle className="w-5 h-5 text-neutral-500" />
                        </div>
                        <p className="text-3xl font-bold mb-2">Medium</p>
                        <p className="text-sm text-neutral-400">
                            {portfolioSentiment.top_risks.length} risks identified
                        </p>
                    </div>
                </div>
            )}

            {/* Sentiment Exposure */}
            {portfolioSentiment && (
                <div className="card">
                    <h2 className="text-xl font-bold mb-6">Sentiment Exposure</h2>
                    <div className="space-y-4">
                        {Object.entries(portfolioSentiment.sentiment_exposure).map(
                            ([category, percentage]: [string, any]) => (
                                <div key={category}>
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-sm font-medium capitalize">{category}</span>
                                        <span className="font-mono text-sm">
                                            {(percentage * 100).toFixed(1)}%
                                        </span>
                                    </div>
                                    <div className="w-full h-3 bg-dark-bg rounded-full overflow-hidden">
                                        <div
                                            className={`h-full ${category === 'bullish'
                                                    ? 'bg-bullish-500'
                                                    : category === 'bearish'
                                                        ? 'bg-bearish-500'
                                                        : 'bg-neutral-500'
                                                }`}
                                            style={{ width: `${percentage * 100}%` }}
                                        ></div>
                                    </div>
                                </div>
                            )
                        )}
                    </div>
                </div>
            )}

            {/* Risk Metrics & Optimization */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Sentiment-at-Risk */}
                {risk && (
                    <div className="card">
                        <h2 className="text-xl font-bold mb-6">Sentiment-at-Risk (SaR)</h2>
                        <div className="space-y-4">
                            <div className="p-4 bg-dark-bg rounded-lg">
                                <p className="text-sm text-neutral-400 mb-1">95% Confidence</p>
                                <p className="text-2xl font-bold text-bearish-400">
                                    {(risk.var_95 * 100).toFixed(2)}% max loss
                                </p>
                            </div>
                            <div className="p-4 bg-dark-bg rounded-lg">
                                <p className="text-sm text-neutral-400 mb-1">99% Confidence</p>
                                <p className="text-2xl font-bold text-bearish-400">
                                    {(risk.var_99 * 100).toFixed(2)}% max loss
                                </p>
                            </div>
                            <div className="p-4 bg-dark-bg rounded-lg">
                                <p className="text-sm text-neutral-400 mb-1">Expected Shortfall</p>
                                <p className="text-2xl font-bold">
                                    {(risk.expected_shortfall * 100).toFixed(2)}%
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Optimization Suggestions */}
                {optimization && (
                    <div className="card">
                        <h2 className="text-xl font-bold mb-6">Optimization Suggestions</h2>
                        <div className="mb-4 p-4 bg-blue-500/10 rounded-lg border border-blue-500/30">
                            <p className="text-sm text-neutral-400 mb-1">Potential Sharpe Ratio</p>
                            <p className="text-2xl font-bold text-blue-400">
                                {optimization.current_sharpe.toFixed(2)} → {optimization.optimized_sharpe.toFixed(2)}
                            </p>
                        </div>
                        <div className="space-y-3">
                            {optimization.recommendations.map((rec: any, idx: number) => (
                                <div
                                    key={idx}
                                    className="p-3 bg-dark-bg rounded-lg border border-dark-border"
                                >
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="font-mono font-semibold">{rec.ticker}</span>
                                        <span
                                            className={`px-2 py-1 rounded text-xs font-medium ${rec.action === 'reduce'
                                                    ? 'bg-bearish-500/20 text-bearish-400'
                                                    : rec.action === 'increase'
                                                        ? 'bg-bullish-500/20 text-bullish-400'
                                                        : 'bg-blue-500/20 text-blue-400'
                                                }`}
                                        >
                                            {rec.action.toUpperCase()}
                                        </span>
                                    </div>
                                    <p className="text-sm text-neutral-400">{rec.reason}</p>
                                    {rec.current_weight && (
                                        <p className="text-xs text-neutral-500 mt-1">
                                            {(rec.current_weight * 100).toFixed(1)}% →{' '}
                                            {(rec.suggested_weight * 100).toFixed(1)}%
                                        </p>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Top Risks */}
            {portfolioSentiment && portfolioSentiment.top_risks.length > 0 && (
                <div className="card">
                    <h2 className="text-xl font-bold mb-6">Top Portfolio Risks</h2>
                    <div className="space-y-3">
                        {portfolioSentiment.top_risks.map((risk: any, idx: number) => (
                            <div
                                key={idx}
                                className="p-4 bg-dark-bg rounded-lg border border-dark-border"
                            >
                                <div className="flex items-start justify-between mb-2">
                                    <div className="flex items-center space-x-3">
                                        <span className="font-mono font-semibold text-lg">
                                            {risk.ticker}
                                        </span>
                                        <span
                                            className={`px-2 py-1 rounded text-xs font-medium ${risk.severity === 'high'
                                                    ? 'bg-bearish-500/20 text-bearish-400 border border-bearish-500/30'
                                                    : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                                                }`}
                                        >
                                            {risk.severity.toUpperCase()}
                                        </span>
                                    </div>
                                    <span className="text-sm text-neutral-400 capitalize">
                                        {risk.risk_type.replace('_', ' ')}
                                    </span>
                                </div>
                                <p className="text-sm text-neutral-300">{risk.recommendation}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}

export default Portfolio
