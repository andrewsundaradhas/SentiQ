import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface SentimentBadgeProps {
    score: number
    size?: 'sm' | 'md' | 'lg'
    showIcon?: boolean
    showLabel?: boolean
}

const SentimentBadge = ({
    score,
    size = 'md',
    showIcon = true,
    showLabel = true,
}: SentimentBadgeProps) => {
    const getSentiment = (score: number) => {
        if (score > 0.2) return 'bullish'
        if (score < -0.2) return 'bearish'
        return 'neutral'
    }

    const sentiment = getSentiment(score)

    const sizeClasses = {
        sm: 'text-xs px-2 py-0.5',
        md: 'text-sm px-3 py-1',
        lg: 'text-base px-4 py-2',
    }

    const iconSizes = {
        sm: 'w-3 h-3',
        md: 'w-4 h-4',
        lg: 'w-5 h-5',
    }

    const getIcon = () => {
        if (sentiment === 'bullish') return <TrendingUp className={iconSizes[size]} />
        if (sentiment === 'bearish') return <TrendingDown className={iconSizes[size]} />
        return <Minus className={iconSizes[size]} />
    }

    const getLabel = () => {
        if (sentiment === 'bullish') return 'Bullish'
        if (sentiment === 'bearish') return 'Bearish'
        return 'Neutral'
    }

    const badgeClass = `sentiment-${sentiment} ${sizeClasses[size]}`

    return (
        <span className={badgeClass}>
            <span className="flex items-center space-x-1">
                {showIcon && getIcon()}
                {showLabel && <span>{getLabel()}</span>}
                <span className="font-mono font-semibold">
                    {score > 0 ? '+' : ''}
                    {score.toFixed(2)}
                </span>
            </span>
        </span>
    )
}

export default SentimentBadge
