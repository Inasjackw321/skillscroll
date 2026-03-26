import { useState, useEffect, useRef, useCallback } from 'react'
import FactCard from './components/FactCard.jsx'
import MathCard from './components/MathCard.jsx'
import QuizCard from './components/QuizCard.jsx'
import StatsPanel from './components/StatsPanel.jsx'
import InstallBanner from './components/InstallBanner.jsx'
import { loadScores, saveScores, recordEngagement, generateFeed, resetScores } from './algorithm/feed.js'
import appStyles from './App.module.css'

const BATCH_SIZE = 10
const LOAD_THRESHOLD = 3 // load more when N cards from end

export default function App() {
  const [scores, setScores] = useState(() => loadScores())
  const [feed, setFeed] = useState(() => [])
  const [currentIdx, setCurrentIdx] = useState(0)
  const [showStats, setShowStats] = useState(false)
  const [likedCards, setLikedCards] = useState(() => new Set())
  const [dislikedCards, setDislikedCards] = useState(() => new Set())
  const [toast, setToast] = useState(null)
  const [streak, setStreak] = useState(0)

  const containerRef = useRef(null)
  const touchStartY = useRef(null)
  const isScrolling = useRef(false)
  const scoreRef = useRef(scores)

  // Keep ref in sync so callbacks always have latest scores
  useEffect(() => { scoreRef.current = scores }, [scores])

  // Initialize feed
  useEffect(() => {
    const initialFeed = generateFeed(scores, BATCH_SIZE)
    setFeed(initialFeed)
  }, [])

  // Load more cards when approaching end
  useEffect(() => {
    if (feed.length - currentIdx <= LOAD_THRESHOLD) {
      const moreFeed = generateFeed(scoreRef.current, BATCH_SIZE)
      setFeed(prev => [...prev, ...moreFeed])
    }
  }, [currentIdx, feed.length])

  // Save scores on change
  useEffect(() => {
    saveScores(scores)
    setStreak(scores.streak || 0)
  }, [scores])

  // Update scores and show toast
  const engage = useCallback((item, event, message) => {
    setScores(prev => {
      const updated = recordEngagement(prev, item, event)
      return updated
    })
    if (message) {
      showToast(message)
    }
  }, [])

  function showToast(msg) {
    setToast(msg)
    setTimeout(() => setToast(null), 2000)
  }

  // ─── Navigation ────────────────────────────────────────────────────────────
  function goNext() {
    if (isScrolling.current) return
    isScrolling.current = true
    setCurrentIdx(i => i + 1)
    // Record as "read" if they scroll past (mild positive signal)
    const current = feed[currentIdx]
    if (current) engage(current, 'read', null)
    setTimeout(() => { isScrolling.current = false }, 400)
  }

  function goPrev() {
    if (isScrolling.current || currentIdx === 0) return
    isScrolling.current = true
    setCurrentIdx(i => i - 1)
    setTimeout(() => { isScrolling.current = false }, 400)
  }

  // ─── Keyboard ──────────────────────────────────────────────────────────────
  useEffect(() => {
    function handleKey(e) {
      if (e.key === 'ArrowDown' || e.key === 'j') goNext()
      if (e.key === 'ArrowUp' || e.key === 'k') goPrev()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [currentIdx, feed])

  // ─── Mouse wheel ───────────────────────────────────────────────────────────
  useEffect(() => {
    let wheelDelta = 0
    let wheelTimer = null

    function handleWheel(e) {
      e.preventDefault()
      wheelDelta += e.deltaY
      clearTimeout(wheelTimer)
      wheelTimer = setTimeout(() => {
        if (Math.abs(wheelDelta) > 30) {
          if (wheelDelta > 0) goNext()
          else goPrev()
        }
        wheelDelta = 0
      }, 80)
    }

    const el = containerRef.current
    el?.addEventListener('wheel', handleWheel, { passive: false })
    return () => el?.removeEventListener('wheel', handleWheel)
  }, [currentIdx, feed])

  // ─── Touch swipe ───────────────────────────────────────────────────────────
  useEffect(() => {
    function handleTouchStart(e) {
      touchStartY.current = e.touches[0].clientY
    }
    function handleTouchEnd(e) {
      if (touchStartY.current === null) return
      const dy = touchStartY.current - e.changedTouches[0].clientY
      touchStartY.current = null
      if (dy > 50) goNext()
      else if (dy < -50) goPrev()
    }
    const el = containerRef.current
    el?.addEventListener('touchstart', handleTouchStart, { passive: true })
    el?.addEventListener('touchend', handleTouchEnd, { passive: true })
    return () => {
      el?.removeEventListener('touchstart', handleTouchStart)
      el?.removeEventListener('touchend', handleTouchEnd)
    }
  }, [currentIdx, feed])

  // ─── Actions ───────────────────────────────────────────────────────────────
  function handleLike(item) {
    if (likedCards.has(item.id)) return
    setLikedCards(prev => new Set([...prev, item.id]))
    setDislikedCards(prev => { const s = new Set(prev); s.delete(item.id); return s })
    engage(item, 'like', '❤️ Liked! More like this coming up.')
  }

  function handleDislike(item) {
    if (dislikedCards.has(item.id)) return
    setDislikedCards(prev => new Set([...prev, item.id]))
    setLikedCards(prev => { const s = new Set(prev); s.delete(item.id); return s })
    engage(item, 'dislike', '👎 Got it. Less of this.')
  }

  function handleCorrect(item) {
    engage(item, 'correct', `🎉 Correct! Streak: ${(scoreRef.current.streak || 0) + 1}`)
  }

  function handleWrong(item) {
    engage(item, 'wrong', null)
  }

  function handleReset() {
    const fresh = resetScores()
    setScores(fresh)
    setLikedCards(new Set())
    setDislikedCards(new Set())
    setFeed(generateFeed(fresh, BATCH_SIZE))
    setCurrentIdx(0)
    setShowStats(false)
    showToast('🔄 Algorithm reset!')
  }

  const currentItem = feed[currentIdx]

  return (
    <div className={appStyles.app} ref={containerRef}>
      {/* Header */}
      <div className={appStyles.header}>
        <span className={appStyles.logo}>SkillScroll</span>
        <div className={appStyles.headerRight}>
          {streak >= 3 && (
            <span className={appStyles.streakBadge}>🔥 {streak}</span>
          )}
          <button
            className={appStyles.statsBtn}
            onClick={() => setShowStats(true)}
            title="View your profile"
          >
            📊
          </button>
        </div>
      </div>

      {/* Card stack - only render current + neighbors for performance */}
      <div className={appStyles.cardContainer}>
        {feed.slice(Math.max(0, currentIdx - 1), currentIdx + 3).map((item, relIdx) => {
          const absIdx = Math.max(0, currentIdx - 1) + relIdx
          const offset = absIdx - currentIdx
          return (
            <div
              key={`${item.id}-${absIdx}`}
              className={appStyles.cardSlot}
              style={{
                transform: `translateY(${offset * 100}%)`,
                transition: 'transform 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
                zIndex: offset === 0 ? 10 : 1,
                opacity: Math.abs(offset) > 1 ? 0 : 1,
              }}
            >
              <div className={appStyles.cardBg}>
                {item.type === 'fact' && (
                  <FactCard
                    item={item}
                    onLike={() => handleLike(item)}
                    onDislike={() => handleDislike(item)}
                    liked={likedCards.has(item.id)}
                    disliked={dislikedCards.has(item.id)}
                  />
                )}
                {item.type === 'math' && (
                  <MathCard
                    item={item}
                    onCorrect={() => handleCorrect(item)}
                    onWrong={() => handleWrong(item)}
                  />
                )}
                {item.type === 'quiz' && (
                  <QuizCard
                    item={item}
                    onCorrect={() => handleCorrect(item)}
                    onWrong={() => handleWrong(item)}
                  />
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Scroll indicator */}
      <div className={appStyles.scrollHint}>
        <div className={appStyles.scrollDots}>
          {[...Array(Math.min(5, feed.length))].map((_, i) => {
            const dist = Math.abs(i - (currentIdx % 5))
            return (
              <div
                key={i}
                className={appStyles.dot}
                style={{ opacity: dist === 0 ? 1 : dist === 1 ? 0.4 : 0.15 }}
              />
            )
          })}
        </div>
        <span className={appStyles.swipeHint}>Swipe up for next</span>
      </div>

      {/* Type indicator bottom left */}
      <div className={appStyles.typeIndicator}>
        {currentItem?.type === 'fact' && '💡 Fact'}
        {currentItem?.type === 'math' && '🧮 Math'}
        {currentItem?.type === 'quiz' && '❓ Quiz'}
      </div>

      {/* Toast */}
      {toast && (
        <div className={appStyles.toast}>{toast}</div>
      )}

      {/* Stats panel */}
      {showStats && (
        <StatsPanel
          scores={scores}
          onClose={() => setShowStats(false)}
          onReset={handleReset}
        />
      )}

      {/* PWA install banner */}
      <InstallBanner />
    </div>
  )
}
