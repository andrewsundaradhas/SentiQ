import { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Activity, TrendingUp, Bell, Briefcase, Menu } from 'lucide-react'

interface LayoutProps {
    children: ReactNode
}

const Layout = ({ children }: LayoutProps) => {
    const location = useLocation()

    const navItems = [
        { path: '/', label: 'Dashboard', icon: Activity },
        { path: '/alerts', label: 'Alerts', icon: Bell },
        { path: '/portfolio', label: 'Portfolio', icon: Briefcase },
    ]

    const isActive = (path: string) => location.pathname === path

    return (
        <div className="min-h-screen bg-dark-bg">
            {/* Header */}
            <header className="bg-dark-surface border-b border-dark-border sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        {/* Logo */}
                        <Link to="/" className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                                <TrendingUp className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-xl font-bold text-gradient">SentimentEdge AI</h1>
                                <p className="text-xs text-neutral-400">Real-Time Market Intelligence</p>
                            </div>
                        </Link>

                        {/* Navigation */}
                        <nav className="hidden md:flex items-center space-x-1">
                            {navItems.map((item) => {
                                const Icon = item.icon
                                return (
                                    <Link
                                        key={item.path}
                                        to={item.path}
                                        className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all ${isActive(item.path)
                                                ? 'bg-blue-600 text-white'
                                                : 'text-neutral-400 hover:text-white hover:bg-dark-bg'
                                            }`}
                                    >
                                        <Icon className="w-5 h-5" />
                                        <span className="font-medium">{item.label}</span>
                                    </Link>
                                )
                            })}
                        </nav>

                        {/* User menu */}
                        <div className="flex items-center space-x-4">
                            <button className="relative p-2 text-neutral-400 hover:text-white transition-colors">
                                <Bell className="w-6 h-6" />
                                <span className="absolute top-1 right-1 w-2 h-2 bg-bearish-500 rounded-full"></span>
                            </button>
                            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full"></div>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {children}
            </main>

            {/* Footer */}
            <footer className="bg-dark-surface border-t border-dark-border mt-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-neutral-500">
                            © 2025 SentimentEdge AI. All rights reserved.
                        </p>
                        <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-bullish-500 rounded-full animate-pulse"></div>
                            <span className="text-sm text-neutral-400">System Online</span>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    )
}

export default Layout
