import { useState } from 'react'
import styles from './Card.module.css'
import quizStyles from './QuizCard.module.css'

const CATEGORY_COLORS = {
  science: '#00bcd4',
  history: '#ff7043',
  nature: '#66bb6a',
  psychology: '#ab47bc',
  technology: '#42a5f5',
  geography: '#ffa726',
  language: '#ec407a',
  math: '#26c6da',
}

export default function QuizCard({ item, onCorrect, onWrong }) {
  const [selected, setSelected] = useState(null)
  const [answered, setAnswered] = useState(false)
  const color = CATEGORY_COLORS[item.category] || '#888'

  function pick(idx) {
    if (answered) return
    setSelected(idx)
    setAnswered(true)
    if (idx === item.correct) {
      onCorrect && onCorrect()
    } else {
      onWrong && onWrong()
    }
  }

  function getOptionClass(idx) {
    if (!answered) return quizStyles.option
    if (idx === item.correct) return `${quizStyles.option} ${quizStyles.correct}`
    if (idx === selected && idx !== item.correct) return `${quizStyles.option} ${quizStyles.wrong}`
    return `${quizStyles.option} ${quizStyles.dim}`
  }

  const isCorrect = answered && selected === item.correct

  return (
    <div className={styles.card} style={{ '--accent': color }}>
      <div className={styles.categoryBadge} style={{ background: color }}>
        {item.category.charAt(0).toUpperCase() + item.category.slice(1)} Quiz
      </div>

      <div className={styles.content}>
        <div className={styles.emoji}>{item.emoji}</div>
        <h2 className={styles.title}>{item.question}</h2>

        <div className={quizStyles.options}>
          {item.options.map((opt, idx) => (
            <button
              key={idx}
              className={getOptionClass(idx)}
              onClick={() => pick(idx)}
            >
              <span className={quizStyles.optionLetter}>
                {String.fromCharCode(65 + idx)}
              </span>
              <span className={quizStyles.optionText}>{opt}</span>
              {answered && idx === item.correct && (
                <span className={quizStyles.resultIcon}>✓</span>
              )}
              {answered && idx === selected && idx !== item.correct && (
                <span className={quizStyles.resultIcon}>✗</span>
              )}
            </button>
          ))}
        </div>

        {answered && (
          <div className={`${quizStyles.explanation} ${isCorrect ? quizStyles.explCorrect : quizStyles.explWrong}`}>
            <strong>{isCorrect ? '🎉 Correct!' : '❌ Not quite!'}</strong>
            <p>{item.explanation}</p>
          </div>
        )}
      </div>
    </div>
  )
}
