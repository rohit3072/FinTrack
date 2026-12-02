
import { useEffect, useState } from 'react'

function App() {
  const [status, setStatus] = useState('loading')
  const [message, setMessage] = useState('')
  const [version, setVersion] = useState('')

  useEffect(() => {
    fetch('http://127.0.0.1:8003/api/status/')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Backend connection failed')
        }
        return response.json()
      })
      .then((data) => {
        setStatus(data.status)
        setMessage(data.message)
        setVersion(data.version)
      })
      .catch(() => {
        setStatus('error')
        setMessage('Unable to connect to backend')
      })
  }, [])

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center">
      <div className="text-center px-6">

        <h1 className="text-6xl font-bold text-emerald-400">
          FinTrack
        </h1>

        <p className="text-xl text-slate-400 mt-4">
          Smart Personal Finance Manager
        </p>

        <button className="mt-8 px-8 py-3 bg-emerald-500 text-white font-semibold rounded-xl hover:bg-emerald-600 transition">
          Get Started
        </button>

        <div className="mt-8 bg-slate-900 border border-slate-800 rounded-xl p-5">

          <div className="flex items-center justify-center gap-2">

            <span
              className={`w-3 h-3 rounded-full ${
                status === 'success'
                  ? 'bg-emerald-400 animate-pulse'
                  : status === 'loading'
                  ? 'bg-yellow-400'
                  : 'bg-red-500'
              }`}
            />

            <p className="text-slate-300 font-medium">
              {status === 'loading'
                ? 'Connecting to backend...'
                : status === 'success'
                ? 'Backend Connected'
                : 'Backend Disconnected'}
            </p>

          </div>

          <p className="text-sm text-slate-500 mt-2">
            {message}
          </p>

        </div>

        <p className="mt-6 text-sm text-slate-500">
          FinTrack V{version || '0.1.0'} | Development Mode
        </p>

      </div>
    </div>
  )
}

export default App
