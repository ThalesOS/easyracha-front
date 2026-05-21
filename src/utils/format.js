export function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
}

export function formatDateTime(isoString) {
  const date = new Date(isoString)
  const endDate = new Date(date.getTime() + 90 * 60 * 1000) // +90 minutos (1h30m)
  
  const formatTime = (d) => d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  
  return {
    date: date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' }),
    time: formatTime(date),
    endTime: formatTime(endDate),
    timeRange: `${formatTime(date)} às ${formatTime(endDate)}`,
    weekday: date.toLocaleDateString('pt-BR', { weekday: 'long' }),
  }
}

export function getConfirmedCount(attendances = []) {
  return attendances.filter((a) => a.confirmed).length
}
