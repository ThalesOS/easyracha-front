import React from 'react'

export default function BackButton({ onClick }) {
  return (
    <button style={styles.backBtn} onClick={onClick} aria-label="Voltar">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path d="M19 12H5" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M12 19L5 12L12 5" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    </button>
  )
}

const styles = {
  backBtn: {
    background: '#1c1c1c',
    border: '1px solid #2e2e2e',
    borderRadius: '50%',
    width: 40,
    height: 40,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    padding: 0,
    boxShadow: '0 1px 3px rgba(0,0,0,0.5)',
  }
}
