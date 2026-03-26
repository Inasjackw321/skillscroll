import { useState } from 'react'
import styles from './Card.module.css'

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

export default function FactCard({ item, onLike, onDislike, liked, disliked }) {
  const [expanded, setExpanded] = useState(false)
  const color = CATEGORY_COLORS[item.category] || '#888'

  return (
    <div className={styles.card} style={{ '--accent': color }}>
      <div className={styles.categoryBadge} style={{ background: color }}>
        {item.category.charAt(0).toUpperCase() + item.category.slice(1)}
      </div>

      <div className={styles.content}>
        <div className={styles.emoji}>{item.emoji}</div>
        <h2 className={styles.title}>{item.title}</h2>
        <p className={styles.body}>{item.body}</p>
        {item.source && (
          <p className={styles.source}>📎 {item.source}</p>
        )}
      </div>

      <div className={styles.actions}>
        <button
          className={`${styles.actionBtn} ${liked ? styles.active : ''}`}
          onClick={onLike}
          title="Like"
        >
          <span className={styles.actionIcon}>❤️</span>
          <span className={styles.actionLabel}>Like</span>
        </button>
        <button
          className={`${styles.actionBtn} ${disliked ? styles.activeNeg : ''}`}
          onClick={onDislike}
          title="Not for me"
        >
          <span className={styles.actionIcon}>👎</span>
          <span className={styles.actionLabel}>Less like this</span>
        </button>
        <button
          className={styles.actionBtn}
          onClick={() => setExpanded(e => !e)}
          title="Share fact"
        >
          <span className={styles.actionIcon}>🔖</span>
          <span className={styles.actionLabel}>Bookmark</span>
        </button>
      </div>
    </div>
  )
}
