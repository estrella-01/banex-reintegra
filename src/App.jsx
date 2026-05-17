import { useState, useEffect } from 'react'
import { AppProvider, useApp } from './context/AppContext.jsx'
import BottomNav from './components/BottomNav.jsx'
import HomeScreen    from './screens/HomeScreen.jsx'
import HistoryScreen from './screens/HistoryScreen.jsx'
import RewardsScreen from './screens/RewardsScreen.jsx'
import WalletScreen  from './screens/WalletScreen.jsx'
import QRScreen      from './screens/QRScreen.jsx'
import AdminScreen   from './screens/AdminScreen.jsx'
import SmartAIScreen from './screens/SmartAIScreen.jsx'

function Router() {
  const { activeTab } = useApp()
  const [hash, setHash] = useState(window.location.hash)

  useEffect(() => {
    const onHash = () => setHash(window.location.hash)
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  if (hash === '#/admin') {
    return (
      <div style={{height:'100%',overflowY:'auto'}}>
        <AdminScreen />
        <div style={{position:'fixed',bottom:16,right:16,zIndex:999}}>
          <a href="#" className="btn btn-outline btn-sm"
            onClick={()=>setHash('')}>← App</a>
        </div>
      </div>
    )
  }

  return (
    <div style={{height:'100%',position:'relative'}}>
      {activeTab === 'home'    && <HomeScreen />}
      {activeTab === 'history' && <HistoryScreen />}
      {activeTab === 'qr'      && <QRScreen />}
      {activeTab === 'rewards' && <RewardsScreen />}
      {activeTab === 'wallet'  && <WalletScreen />}
      {activeTab === 'smartai' && <SmartAIScreen />}
      <BottomNav />
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <Router />
    </AppProvider>
  )
}
