import { useState, useEffect } from 'react'
import { Plus, Trash2, Edit, Play } from 'lucide-react'
import { alertsApi, Alert } from '../services/api'

const Alerts = () => {
    const [alerts, setAlerts] = useState<Alert[]>([])
    const [loading, setLoading] = useState(true)
    const [showCreateModal, setShowCreateModal] = useState(false)

    useEffect(() => {
        const fetchAlerts = async () => {
            try {
                setLoading(true)
                const data = await alertsApi.getAlerts()
                setAlerts(data)
            } catch (error) {
                console.error('Failed to fetch alerts:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchAlerts()
    }, [])

    const handleDelete = async (alertId: string) => {
        if (!confirm('Are you sure you want to delete this alert?')) return

        try {
            await alertsApi.deleteAlert(alertId)
            setAlerts(alerts.filter((a) => a.id !== alertId))
        } catch (error) {
            console.error('Failed to delete alert:', error)
        }
    }

    const handleTest = async (alertId: string) => {
        try {
            const result = await alertsApi.testAlert(alertId)
            alert(
                `Alert would have triggered ${result.trigger_count} times in the last ${result.test_period}`
            )
        } catch (error) {
            console.error('Failed to test alert:', error)
        }
    }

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
                    <h1 className="text-3xl font-bold">Alerts</h1>
                    <p className="text-neutral-400 mt-1">
                        Manage your custom sentiment alerts
                    </p>
                </div>
                <button
                    onClick={() => setShowCreateModal(true)}
                    className="btn-primary"
                >
                    <Plus className="w-5 h-5 mr-2" />
                    Create Alert
                </button>
            </div>

            {/* Alerts List */}
            {alerts.length === 0 ? (
                <div className="card text-center py-12">
                    <p className="text-neutral-400 mb-4">No alerts configured yet</p>
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="btn-primary"
                    >
                        Create Your First Alert
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6">
                    {alerts.map((alert) => (
                        <div key={alert.id} className="card">
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex-1">
                                    <div className="flex items-center space-x-3 mb-2">
                                        <h3 className="text-xl font-bold">{alert.config.name}</h3>
                                        <span
                                            className={`px-2 py-1 rounded-full text-xs font-medium ${alert.config.enabled
                                                    ? 'bg-bullish-500/20 text-bullish-400 border border-bullish-500/30'
                                                    : 'bg-neutral-500/20 text-neutral-400 border border-neutral-500/30'
                                                }`}
                                        >
                                            {alert.config.enabled ? 'Active' : 'Disabled'}
                                        </span>
                                        <span
                                            className={`px-2 py-1 rounded-full text-xs font-medium ${alert.config.priority === 'high'
                                                    ? 'bg-bearish-500/20 text-bearish-400 border border-bearish-500/30'
                                                    : alert.config.priority === 'medium'
                                                        ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                                                        : 'bg-neutral-500/20 text-neutral-400 border border-neutral-500/30'
                                                }`}
                                        >
                                            {alert.config.priority}
                                        </span>
                                    </div>
                                    <div className="flex flex-wrap gap-2 mb-3">
                                        {alert.config.tickers.map((ticker) => (
                                            <span
                                                key={ticker}
                                                className="px-2 py-1 bg-dark-bg rounded font-mono text-sm"
                                            >
                                                {ticker}
                                            </span>
                                        ))}
                                    </div>
                                    <div className="space-y-2">
                                        {alert.config.conditions.map((condition, idx) => (
                                            <p key={idx} className="text-sm text-neutral-400">
                                                When <span className="text-white font-medium">{condition.field}</span>{' '}
                                                <span className="text-white font-medium">
                                                    {condition.operator.replace('_', ' ')}
                                                </span>{' '}
                                                <span className="text-white font-medium">{condition.value}</span>
                                            </p>
                                        ))}
                                    </div>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <button
                                        onClick={() => handleTest(alert.id)}
                                        className="p-2 hover:bg-dark-bg rounded-lg transition-colors"
                                        title="Test alert"
                                    >
                                        <Play className="w-5 h-5 text-neutral-400" />
                                    </button>
                                    <button
                                        className="p-2 hover:bg-dark-bg rounded-lg transition-colors"
                                        title="Edit alert"
                                    >
                                        <Edit className="w-5 h-5 text-neutral-400" />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(alert.id)}
                                        className="p-2 hover:bg-dark-bg rounded-lg transition-colors"
                                        title="Delete alert"
                                    >
                                        <Trash2 className="w-5 h-5 text-bearish-400" />
                                    </button>
                                </div>
                            </div>

                            {/* Stats */}
                            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-dark-border">
                                <div>
                                    <p className="text-xs text-neutral-400 mb-1">Triggered</p>
                                    <p className="text-lg font-bold">{alert.trigger_count} times</p>
                                </div>
                                <div>
                                    <p className="text-xs text-neutral-400 mb-1">Last Triggered</p>
                                    <p className="text-sm">
                                        {alert.last_triggered
                                            ? new Date(alert.last_triggered).toLocaleDateString()
                                            : 'Never'}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-neutral-400 mb-1">Notifications</p>
                                    <div className="flex flex-wrap gap-1">
                                        {alert.config.notification_methods.map((method) => (
                                            <span
                                                key={method}
                                                className="px-2 py-0.5 bg-dark-bg rounded text-xs capitalize"
                                            >
                                                {method}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Create Alert Modal (placeholder) */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="card max-w-2xl w-full mx-4">
                        <h2 className="text-2xl font-bold mb-4">Create New Alert</h2>
                        <p className="text-neutral-400 mb-6">
                            Alert creation form will be implemented here
                        </p>
                        <div className="flex justify-end space-x-3">
                            <button
                                onClick={() => setShowCreateModal(false)}
                                className="btn-secondary"
                            >
                                Cancel
                            </button>
                            <button className="btn-primary">Create Alert</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default Alerts
