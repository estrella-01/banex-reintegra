import { useApp } from '../context/AppContext.jsx'
import { IC } from './Icons.jsx'

export default function BottomNav() {
  const { activeTab, setActiveTab } = useApp()

  const items = [
    { id:'home',    icon:IC.home    },
    { id:'history', icon:IC.history },
    { id:'qr',      icon:null       },
    { id:'rewards', icon:IC.gift    },
    { id:'wallet',  icon:IC.wallet  },
    { id:'smartai', icon:IC.chart   },
  ]

  return (
    <nav className="bottom-nav">
      {items.map(item => {
        if (item.id === 'qr') return (
          <div key="qr" className="nav-qr" onClick={() => setActiveTab('qr')}>
            {IC.qr('#0A0A0F', 26)}
          </div>
        )
        const active = activeTab === item.id
        return (
          <div key={item.id} className="nav-item" onClick={() => setActiveTab(item.id)}>
            {item.icon(active ? '#F5A623' : '#4B5563', 22)}
            {active && <span className="nav-dot" />}
          </div>
        )
      })}
    </nav>
  )
}
