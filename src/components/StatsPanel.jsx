import styles from './StatsPanel.module.css'
import { CATEGORIES } from '../data/content.js'

const CATEGORY_EMOJI = {
  [CATEGORIES.SCIENCE]: '🔬',
  [CATEGORIES.HISTORY]: '📜',
  [CATEGORIES.NATURE]: '🌿',
  [CATEGORIES.PSYCHOLOGY]: '🧠',
  [CATEGORIES.TECHNOLOGY]: '💻',
  [CATEGORIES.GEOGRAPHY]: '🌍',
  [CATEGORIES.LANGUAGE]: '📝',
  [CATEGORIES.MATH]: '🔢',
}

export default function StatsPanel({ scores, onClose, onReset }) {
  const catEntries = Object.entries(scores.categories)
    .sort((a, b) => b[1] - a[1])

  const maxScore = Math.max(...catEntries.map(e => e[1]), 1)

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.panel} onClick={e => e.stopPropagation()}>
        <div className={styles.header}>
          <h2 className={styles.panelTitle}>📊 Your Profile</h2>
          <button className={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        <div className={styles.meta}>
          <div className={styles.metaItem}>
            <span className={styles.metaValue}>{scores.totalEngagements || 0}</span>
            <span className={styles.metaLabel}>Engagements</span>
          </div>
          <div className={styles.metaItem}>
            <span className={styles.metaValue}>{scores.streak || 0}</span>
            <span className={styles.metaLabel}>🔥 Streak</span>
          </div>
          <div className={styles.metaItem}>
            <span className={styles.metaValue}>{scores.seen?.length || 0}</span>
            <span className={styles.metaLabel}>Cards seen</span>
          </div>
        </div>

        <h3 className={styles.sectionTitle}>Category Interest</h3>
        <div className={styles.bars}>
          {catEntries.map(([cat, score]) => (
            <div key={cat} className={styles.barRow}>
              <span className={styles.barLabel}>
                {CATEGORY_EMOJI[cat] || '📌'} {cat}
              </span>
              <div className={styles.barTrack}>
                <div
                  className={styles.barFill}
                  style={{ width: `${Math.min(100, (score / maxScore) * 100)}%` }}
                />
              </div>
              <span className={styles.barScore}>{score}</span>
            </div>
          ))}
        </div>

        <h3 className={styles.sectionTitle}>Content Type Preference</h3>
        <div className={styles.typeChips}>
          {Object.entries(scores.types).map(([type, score]) => (
            <div key={type} className={styles.chip}>
              <span>{type === 'fact' ? '💡' : type === 'math' ? '🧮' : '❓'}</span>
              <span className={styles.chipLabel}>{type}</span>
              <span className={styles.chipScore}>{score}</span>
            </div>
          ))}
        </div>

        <button className={styles.resetBtn} onClick={onReset}>
          🔄 Reset Algorithm
        </button>
      </div>
    </div>
  )
}
