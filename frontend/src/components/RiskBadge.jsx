const riskConfig = {
  LOW: {
    label: 'Low risk',
    className: 'risk-badge-low',
    icon: '●',
    color: '#568756'
  },
  MODERATE: {
    label: 'Moderate risk',
    className: 'risk-badge-moderate',
    icon: '◆',
    color: '#d98f2c'
  },
  HIGH: {
    label: 'High risk — crisis support available',
    className: 'risk-badge-high',
    icon: '▲',
    color: '#dc2626'
  }
}

export const RiskBadge = ({ level = 'LOW' }) => {
  const config = riskConfig[level] || riskConfig.LOW
  return (
    <span className={config.className}>
      <span style={{ marginRight: 4 }}>{config.icon}</span>
      {config.label}
    </span>
  )
}
