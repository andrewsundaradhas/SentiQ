import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
})

// Types
export interface SentimentScore {
    ticker: string
    score: number
    sentiment: 'bullish' | 'bearish' | 'neutral'
    confidence: number
    volume: number
    volume_zscore: number
    timestamp: string
    breakdown: {
        twitter: number
        reddit: number
        news: number
        sec_filings: number
    }
}

export interface MarketOverview {
    sp500_sentiment: number
    nasdaq_sentiment: number
    fear_greed_index: number
    top_sectors: Array<{ sector: string; sentiment: number }>
    top_movers: Array<{ ticker: string; sentiment: number; change: number }>
    timestamp: string
}

export interface Alert {
    id: string
    user_id: string
    config: {
        name: string
        tickers: string[]
        conditions: Array<{
            field: string
            operator: string
            value: number
        }>
        notification_methods: string[]
        webhook_url?: string
        priority: 'low' | 'medium' | 'high'
        active_schedule?: string
        enabled: boolean
    }
    created_at: string
    updated_at: string
    last_triggered?: string
    trigger_count: number
}

// API functions
export const sentimentApi = {
    getSentiment: async (ticker: string): Promise<SentimentScore> => {
        const response = await api.get(`/api/v1/sentiment/${ticker}`)
        return response.data
    },

    getSentimentHistory: async (
        ticker: string,
        timeframe: string = '24h'
    ): Promise<any> => {
        const response = await api.get(`/api/v1/sentiment/${ticker}/history`, {
            params: { timeframe },
        })
        return response.data
    },

    getMarketOverview: async (): Promise<MarketOverview> => {
        const response = await api.get('/api/v1/sentiment/market-overview')
        return response.data
    },

    getBatchSentiment: async (tickers: string[]): Promise<any> => {
        const response = await api.post('/api/v1/sentiment/batch', tickers)
        return response.data
    },

    getSources: async (ticker: string, limit: number = 10): Promise<any> => {
        const response = await api.get(`/api/v1/sentiment/${ticker}/sources`, {
            params: { limit },
        })
        return response.data
    },
}

export const alertsApi = {
    getAlerts: async (enabledOnly: boolean = false): Promise<Alert[]> => {
        const response = await api.get('/api/v1/alerts', {
            params: { enabled_only: enabledOnly },
        })
        return response.data
    },

    createAlert: async (alertConfig: any): Promise<Alert> => {
        const response = await api.post('/api/v1/alerts', alertConfig)
        return response.data
    },

    updateAlert: async (alertId: string, alertConfig: any): Promise<Alert> => {
        const response = await api.put(`/api/v1/alerts/${alertId}`, alertConfig)
        return response.data
    },

    deleteAlert: async (alertId: string): Promise<void> => {
        await api.delete(`/api/v1/alerts/${alertId}`)
    },

    getAlertHistory: async (alertId: string, limit: number = 50): Promise<any> => {
        const response = await api.get(`/api/v1/alerts/${alertId}/history`, {
            params: { limit },
        })
        return response.data
    },

    testAlert: async (alertId: string): Promise<any> => {
        const response = await api.post(`/api/v1/alerts/${alertId}/test`)
        return response.data
    },
}

export const analyticsApi = {
    getPrediction: async (ticker: string, timeHorizon: string = '24hr'): Promise<any> => {
        const response = await api.get(`/api/v1/analytics/prediction/${ticker}`, {
            params: { time_horizon: timeHorizon },
        })
        return response.data
    },

    getInfluencers: async (ticker: string, limit: number = 10): Promise<any> => {
        const response = await api.get(`/api/v1/analytics/influencers/${ticker}`, {
            params: { limit },
        })
        return response.data
    },

    getCorrelation: async (
        ticker1: string,
        ticker2: string,
        timeframe: string = '30d'
    ): Promise<any> => {
        const response = await api.get(
            `/api/v1/analytics/correlation/${ticker1}/${ticker2}`,
            { params: { timeframe } }
        )
        return response.data
    },

    getMomentum: async (ticker: string): Promise<any> => {
        const response = await api.get(`/api/v1/analytics/momentum/${ticker}`)
        return response.data
    },

    backtest: async (ticker: string, strategy: any): Promise<any> => {
        const response = await api.post('/api/v1/analytics/backtest', {
            ticker,
            strategy,
        })
        return response.data
    },
}

export const portfolioApi = {
    importPortfolio: async (file: File): Promise<any> => {
        const formData = new FormData()
        formData.append('file', file)
        const response = await api.post('/api/v1/portfolio/import', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        })
        return response.data
    },

    getPortfolioSentiment: async (portfolioId: string = 'default'): Promise<any> => {
        const response = await api.get('/api/v1/portfolio/sentiment', {
            params: { portfolio_id: portfolioId },
        })
        return response.data
    },

    getRisk: async (
        portfolioId: string = 'default',
        timeHorizon: string = '24hr'
    ): Promise<any> => {
        const response = await api.get('/api/v1/portfolio/risk', {
            params: { portfolio_id: portfolioId, time_horizon: timeHorizon },
        })
        return response.data
    },

    getOptimization: async (portfolioId: string = 'default'): Promise<any> => {
        const response = await api.get('/api/v1/portfolio/optimization', {
            params: { portfolio_id: portfolioId },
        })
        return response.data
    },

    runScenario: async (portfolioId: string = 'default', scenario: any): Promise<any> => {
        const response = await api.post('/api/v1/portfolio/scenario', scenario, {
            params: { portfolio_id: portfolioId },
        })
        return response.data
    },
}

export default api
