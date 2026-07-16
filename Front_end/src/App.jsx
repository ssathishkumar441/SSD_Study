import { useState, useCallback } from 'react'
import StudyLogForm from './StudyLogForm'
import LearnedScreen from './LearnedScreen'
import UploadMark from './UploadMark'
import MarksScreen from './MarksScreen'
import UploadMedia from './UploadMedia'
import './index.css'

// ─── Calculator ───────────────────────────────────────────────────────────────
const BUTTONS = [
  ['AC', '+/-', '%', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '−'],
  ['1', '2', '3', '+'],
  ['0', '.', '='],
]

function Calculator() {
  const [display, setDisplay] = useState('0')
  const [prev, setPrev] = useState(null)
  const [op, setOp] = useState(null)
  const [waitNext, setWaitNext] = useState(false)
  const [expression, setExpression] = useState('')

  const handleBtn = useCallback((label) => {
    if (label === 'AC') {
      setDisplay('0'); setPrev(null); setOp(null); setWaitNext(false); setExpression('')
      return
    }
    if (label === '+/-') { setDisplay((d) => String(parseFloat(d) * -1)); return }
    if (label === '%')   { setDisplay((d) => String(parseFloat(d) / 100)); return }

    if (['÷', '×', '−', '+'].includes(label)) {
      setPrev(parseFloat(display)); setOp(label); setWaitNext(true)
      setExpression(`${display} ${label}`)
      return
    }
    if (label === '=') {
      if (op === null || prev === null) return
      const cur = parseFloat(display)
      const opMap = { '÷': prev / cur, '×': prev * cur, '−': prev - cur, '+': prev + cur }
      const result = opMap[op]
      const formatted = Number.isInteger(result) ? String(result) : parseFloat(result.toFixed(10)).toString()
      setExpression(`${prev} ${op} ${cur} =`)
      setDisplay(formatted); setPrev(null); setOp(null); setWaitNext(true)
      return
    }
    if (label === '.') {
      if (waitNext) { setDisplay('0.'); setWaitNext(false); return }
      if (!display.includes('.')) setDisplay((d) => d + '.')
      return
    }
    if (waitNext) { setDisplay(label); setWaitNext(false) }
    else { setDisplay((d) => (d === '0' ? label : d.length >= 12 ? d : d + label)) }
  }, [display, op, prev, waitNext])

  const isOp = (l) => ['÷', '×', '−', '+'].includes(l)

  return (
    <div className="w-full max-w-xs mx-auto rounded-3xl overflow-hidden shadow-2xl bg-black">
      <div className="px-5 pt-8 pb-4 text-right">
        <p className="text-gray-400 text-sm h-5 truncate">{expression || '\u00A0'}</p>
        <p className="text-white font-light mt-1 truncate"
          style={{ fontSize: display.length > 9 ? '2rem' : '3.5rem', lineHeight: 1.1 }}>
          {display}
        </p>
      </div>
      <div className="grid grid-cols-4 gap-px bg-gray-800 p-px">
        {BUTTONS.flat().map((label, i) => {
          const isZero   = label === '0'
          const isEq     = label === '='
          const isTopRow = ['AC', '+/-', '%'].includes(label)
          return (
            <button
              key={i}
              onClick={() => handleBtn(label)}
              className={[
                'flex items-center justify-center font-medium text-xl select-none transition-opacity active:opacity-70',
                'h-16',
                isZero ? 'col-span-2 justify-start pl-7 rounded-full' : 'rounded-full',
                isEq      ? 'bg-[#aa3bff] text-white hover:bg-[#c084fc]'
                : isOp(label) ? 'bg-[#aa3bff]/80 text-white hover:bg-[#aa3bff]'
                : isTopRow    ? 'bg-gray-600 text-white hover:bg-gray-500'
                :               'bg-gray-800 text-white hover:bg-gray-700',
              ].join(' ')}
            >
              {label}
            </button>
          )
        })}
      </div>
      <div className="h-4 bg-black" />
    </div>
  )
}

// ─── App ──────────────────────────────────────────────────────────────────────
function App() {
  const [screen, setScreen] = useState('home')

  if (screen === 'learned')    return <LearnedScreen onBack={() => setScreen('home')} />
  if (screen === 'uploadmark') return <UploadMark    onViewMarks={() => setScreen('marks')} onBack={() => setScreen('home')} />
  if (screen === 'marks')      return <MarksScreen   onBack={() => setScreen('home')} />

  return (
    <div className="page-root text-gray-700">
      <UploadMedia />
      <div className="max-w-4xl mx-auto flex flex-col gap-6">

        {/* Study Log */}
        <section className="bg-white rounded-xl p-6 shadow-sm">
          <StudyLogForm onViewLearned={() => setScreen('learned')} />
        </section>

        {/* Upload Mark */}
        <section className="bg-white rounded-xl p-6 shadow-sm flex items-center justify-between flex-wrap gap-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-1">Mark Upload</h2>
            <p className="text-sm text-gray-500">Upload your Best Test or Weekly Test marks.</p>
          </div>
          <button
            onClick={() => setScreen('uploadmark')}
            className="px-6 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-600 text-white font-bold text-sm shadow-md shadow-sky-500/30 transition-colors cursor-pointer"
          >
            Upload Mark
          </button>
        </section>

        {/* Calculator */}
        <section className="bg-white rounded-xl p-6 shadow-sm">
          <h2 className="text-center text-xl font-semibold text-gray-900 mb-6">Calculator</h2>
          <Calculator />
        </section>

      </div>
    </div>
  )
}

export default App
