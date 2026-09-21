import React from 'react'
import ReactDOM from 'react-dom/client'

// Apply saved theme on load
if (localStorage.getItem('theme') === 'dark') {
  document.documentElement.classList.add('dark');
}
import App from '@/App.jsx'
import '@/index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <App />
)