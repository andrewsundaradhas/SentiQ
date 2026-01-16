import { useEffect, useRef, useState, useCallback } from 'react'

const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8000'

interface WebSocketMessage {
    type: string
    ticker?: string
    data?: any
    timestamp?: string
}

interface UseWebSocketOptions {
    onMessage?: (message: WebSocketMessage) => void
    onConnect?: () => void
    onDisconnect?: () => void
    onError?: (error: Event) => void
    reconnect?: boolean
    reconnectInterval?: number
}

export const useWebSocket = (options: UseWebSocketOptions = {}) => {
    const {
        onMessage,
        onConnect,
        onDisconnect,
        onError,
        reconnect = true,
        reconnectInterval = 3000,
    } = options

    const [isConnected, setIsConnected] = useState(false)
    const [lastMessage, setLastMessage] = useState<WebSocketMessage | null>(null)
    const wsRef = useRef<WebSocket | null>(null)
    const reconnectTimeoutRef = useRef<NodeJS.Timeout>()
    const subscribedTickersRef = useRef<Set<string>>(new Set())

    const connect = useCallback(() => {
        try {
            const ws = new WebSocket(`${WS_URL}/ws/sentiment`)

            ws.onopen = () => {
                console.log('WebSocket connected')
                setIsConnected(true)
                onConnect?.()

                // Resubscribe to tickers after reconnection
                if (subscribedTickersRef.current.size > 0) {
                    const tickers = Array.from(subscribedTickersRef.current)
                    ws.send(JSON.stringify({ action: 'subscribe', tickers }))
                }
            }

            ws.onmessage = (event) => {
                try {
                    const message: WebSocketMessage = JSON.parse(event.data)
                    setLastMessage(message)
                    onMessage?.(message)
                } catch (error) {
                    console.error('Failed to parse WebSocket message:', error)
                }
            }

            ws.onerror = (error) => {
                console.error('WebSocket error:', error)
                onError?.(error)
            }

            ws.onclose = () => {
                console.log('WebSocket disconnected')
                setIsConnected(false)
                onDisconnect?.()
                wsRef.current = null

                // Attempt to reconnect
                if (reconnect) {
                    reconnectTimeoutRef.current = setTimeout(() => {
                        console.log('Attempting to reconnect...')
                        connect()
                    }, reconnectInterval)
                }
            }

            wsRef.current = ws
        } catch (error) {
            console.error('Failed to create WebSocket connection:', error)
        }
    }, [onConnect, onMessage, onDisconnect, onError, reconnect, reconnectInterval])

    const disconnect = useCallback(() => {
        if (reconnectTimeoutRef.current) {
            clearTimeout(reconnectTimeoutRef.current)
        }
        if (wsRef.current) {
            wsRef.current.close()
            wsRef.current = null
        }
        setIsConnected(false)
    }, [])

    const subscribe = useCallback((tickers: string[]) => {
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            tickers.forEach(ticker => subscribedTickersRef.current.add(ticker))
            wsRef.current.send(JSON.stringify({ action: 'subscribe', tickers }))
        }
    }, [])

    const unsubscribe = useCallback((tickers: string[]) => {
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            tickers.forEach(ticker => subscribedTickersRef.current.delete(ticker))
            wsRef.current.send(JSON.stringify({ action: 'unsubscribe', tickers }))
        }
    }, [])

    const sendMessage = useCallback((message: any) => {
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify(message))
        } else {
            console.warn('WebSocket is not connected')
        }
    }, [])

    useEffect(() => {
        connect()

        return () => {
            disconnect()
        }
    }, [connect, disconnect])

    return {
        isConnected,
        lastMessage,
        subscribe,
        unsubscribe,
        sendMessage,
        connect,
        disconnect,
    }
}
