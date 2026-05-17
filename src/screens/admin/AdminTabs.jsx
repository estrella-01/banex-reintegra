export const TAB_IDS = ['users','pagoQR','cobroQR','depositos','retiros','transfers','extracto','fraude','blockchain']

export default function AdminTabs({ active, onChange, counts }) {
  const tabs = [
    { id:'users',      label:'👥 Usuarios',    count: counts.users      },
    { id:'pagoQR',     label:'📲 Pago QR',     count: counts.pagoQR     },
    { id:'cobroQR',    label:'🏪 Cobro QR',    count: counts.cobroQR    },
    { id:'depositos',  label:'⬇️ Depósitos',   count: counts.depositos  },
    { id:'retiros',    label:'⬆️ Retiros',     count: counts.retiros    },
    { id:'transfers',  label:'↔️ Transfers',   count: counts.transfers  },
    { id:'extracto',   label:'📄 Extracto',    count: counts.extracto   },
    { id:'fraude',     label:'🚨 Fraude',       count: counts.fraude     },
    { id:'blockchain', label:'⛓️ Blockchain',  count: counts.blockchain },
  ]

  return (
    <div style={{
      display:'flex', gap:6, marginBottom:14,
      overflowX:'auto', paddingBottom:4,
      scrollbarWidth:'none', msOverflowStyle:'none',
    }}>
      {tabs.map(t => (
        <button
          key={t.id}
          className={`btn btn-sm${active === t.id ? ' btn-teal' : ' btn-outline'}`}
          onClick={() => onChange(t.id)}
          style={{ fontSize:11, whiteSpace:'nowrap', flexShrink:0 }}
        >
          {t.label}
          {t.count != null && (
            <span style={{
              marginLeft:5, background:'rgba(255,255,255,.12)',
              borderRadius:10, padding:'1px 6px', fontSize:10,
            }}>
              {t.count.toLocaleString()}
            </span>
          )}
        </button>
      ))}
    </div>
  )
}
