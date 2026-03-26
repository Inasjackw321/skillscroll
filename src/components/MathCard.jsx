import { useState } from 'react'
import styles from './Card.module.css'
import mathStyles from './MathCard.module.css'

export default function MathCard({ item, onCorrect, onWrong }) {
  const [input, setInput] = useState('')
  const [status, setStatus] = useState(null) // null | 'correct' | 'wrong'
  const [showHint, setShowHint] = useState(false)
  const [showExplanation, setShowExplanation] = useState(false)
  const [attempts, setAttempts] = useState(0)

  const difficultyColor = { easy: '#66bb6a', medium: '#ffa726', hard: '#ef5350' }
  const color = difficultyColor[item.difficulty] || '#888'

  function checkAnswer() {
    const userVal = parseFloat(input.replace(',', '.'))
    if (isNaN(userVal)) return

    let correct = false
    if (item.acceptRange) {
      correct = userVal >= item.acceptRange[0] && userVal <= item.acceptRange[1]
    } else {
      correct = Math.abs(userVal - item.answer) < 0.01
    }

    setAttempts(a => a + 1)
    if (correct) {
      setStatus('correct')
      onCorrect && onCorrect()
    } else {
      setStatus('wrong')
      onWrong && onWrong()
      if (attempts >= 1) setShowHint(true)
    }
  }

  function handleKey(e) {
    if (e.key === 'Enter') checkAnswer()
  }

  const solved = status === 'correct'

  return (
    <div className={styles.card} style={{ '--accent': color }}>
      <div className={styles.categoryBadge} style={{ background: color }}>
        {item.difficulty.charAt(0).toUpperCase() + item.difficulty.slice(1)} Math
      </div>

      <div className={styles.content}>
        <div className={styles.emoji}>{item.emoji}</div>
        <h2 className={styles.title}>Solve it</h2>
        <p className={mathStyles.question}>{item.question}</p>

        {!solved ? (
          <div className={mathStyles.inputArea}>
            <input
              type="number"
              className={`${mathStyles.answerInput} ${status === 'wrong' ? mathStyles.shake : ''}`}
              placeholder="Your answer..."
              value={input}
              onChange={e => { setInput(e.target.value); setStatus(null) }}
              onKeyDown={handleKey}
              step="any"
            />
            <button className={mathStyles.submitBtn} onClick={checkAnswer}>
              Check ✓
            </button>
          </div>
        ) : (
          <div className={mathStyles.successBanner}>
            🎉 Correct! The answer is <strong>{item.answer}</strong>
          </div>
        )}

        {status === 'wrong' && (
          <p className={mathStyles.wrongMsg}>Not quite — try again! {attempts >= 2 && '(Hint revealed below)'}</p>
        )}

        {showHint && !solved && (
          <div className={mathStyles.hint}>
            <strong>💡 Hint:</strong> {item.hint}
          </div>
        )}

        {!showHint && !solved && (
          <button
            className={mathStyles.hintBtn}
            onClick={() => setShowHint(true)}
          >
            Show hint
          </button>
        )}

        {solved && (
          <div className={mathStyles.explanation}>
            <strong>📖 Explanation:</strong> {item.explanation}
          </div>
        )}
      </div>

      <div className={styles.actions}>
        <div className={mathStyles.attemptsBadge}>
          {attempts === 0 ? 'No attempts yet' : `${attempts} attempt${attempts > 1 ? 's' : ''}`}
        </div>
      </div>
    </div>
  )
}
