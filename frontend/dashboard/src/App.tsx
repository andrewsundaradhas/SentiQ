import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import TickerDetail from './pages/TickerDetail'
import Alerts from './pages/Alerts'
import Portfolio from './pages/Portfolio'

function App() {
    return (
        <Layout>
            <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/ticker/:symbol" element={<TickerDetail />} />
                <Route path="/alerts" element={<Alerts />} />
                <Route path="/portfolio" element={<Portfolio />} />
            </Routes>
        </Layout>
    )
}

export default App
