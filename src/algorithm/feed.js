// SkillScroll Feed Algorithm
// Tracks engagement per category and type, then weights future content accordingly.

import { facts, mathProblems, quizzes, CATEGORIES } from '../data/content.js'

const STORAGE_KEY = 'skillscroll_scores'

const DEFAULT_SCORES = {
  categories: Object.fromEntries(Object.values(CATEGORIES).map(c => [c, 10])),
  types: { fact: 10, math: 10, quiz: 10 },
  seen: [],
  streak: 0,
  totalEngagements: 0,
}

export function loadScores() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      return {
        ...DEFAULT_SCORES,
        ...parsed,
        categories: { ...DEFAULT_SCORES.categories, ...parsed.categories },
        types: { ...DEFAULT_SCORES.types, ...parsed.types },
      }
    }
  } catch {}
  return { ...DEFAULT_SCORES, categories: { ...DEFAULT_SCORES.categories }, types: { ...DEFAULT_SCORES.types }, seen: [] }
}

export function saveScores(scores) {
  try {
    // Keep seen list to last 200 items to avoid infinite growth
    const trimmed = { ...scores, seen: scores.seen.slice(-200) }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed))
  } catch {}
}

// Record an engagement event and update scores
export function recordEngagement(scores, contentItem, event) {
  const s = {
    ...scores,
    categories: { ...scores.categories },
    types: { ...scores.types },
    seen: [...scores.seen],
  }

  const cat = contentItem.category
  const type = contentItem.type

  switch (event) {
    case 'like':
      s.categories[cat] = (s.categories[cat] || 10) + 4
      s.types[type] = (s.types[type] || 10) + 3
      s.streak++
      break
    case 'dislike':
      s.categories[cat] = Math.max(1, (s.categories[cat] || 10) - 3)
      s.types[type] = Math.max(1, (s.types[type] || 10) - 2)
      s.streak = 0
      break
    case 'correct':
      s.categories[cat] = (s.categories[cat] || 10) + 5
      s.types[type] = (s.types[type] || 10) + 4
      s.streak++
      break
    case 'wrong':
      s.categories[cat] = (s.categories[cat] || 10) + 1 // still engaged
      s.types[type] = (s.types[type] || 10) + 1
      break
    case 'skip':
      s.categories[cat] = Math.max(1, (s.categories[cat] || 10) - 1)
      s.streak = 0
      break
    case 'read':
      // Small positive for spending time reading
      s.categories[cat] = (s.categories[cat] || 10) + 1
      break
    default:
      break
  }

  s.totalEngagements = (s.totalEngagements || 0) + 1

  if (!s.seen.includes(contentItem.id)) {
    s.seen.push(contentItem.id)
  }

  return s
}

// Weighted random selection from an array with weight function
function weightedRandom(items, weightFn) {
  const weights = items.map(weightFn)
  const total = weights.reduce((a, b) => a + b, 0)
  let r = Math.random() * total
  for (let i = 0; i < items.length; i++) {
    r -= weights[i]
    if (r <= 0) return items[i]
  }
  return items[items.length - 1]
}

// Generate an infinite feed based on current scores
export function generateFeed(scores, count = 10) {
  const allItems = [...facts, ...mathProblems, ...quizzes]
  const seenSet = new Set(scores.seen)

  // Separate unseen and seen items
  const unseen = allItems.filter(i => !seenSet.has(i.id))
  const seen = allItems.filter(i => seenSet.has(i.id))

  // Weight function: higher score for category + type = more likely
  const weightFn = (item) => {
    const catScore = scores.categories[item.category] || 10
    const typeScore = scores.types[item.type] || 10
    return catScore * typeScore
  }

  const feed = []
  const usedIds = new Set()

  // Prefer unseen content; fall back to seen when exhausted
  const pool = unseen.length > 0 ? [...unseen] : [...seen]
  // Shuffle in some seen content for variety (1 in 5 chance)
  const combined = pool.map(item => ({ item, w: weightFn(item) }))

  while (feed.length < count) {
    if (combined.length === 0) {
      // Reset — all content has been used in this batch
      allItems.forEach(i => {
        if (!usedIds.has(i.id)) combined.push({ item: i, w: weightFn(i) })
      })
      if (combined.length === 0) break
    }

    const totalW = combined.reduce((s, x) => s + x.w, 0)
    let r = Math.random() * totalW
    let chosen = null
    let chosenIdx = -1
    for (let i = 0; i < combined.length; i++) {
      r -= combined[i].w
      if (r <= 0) { chosen = combined[i].item; chosenIdx = i; break }
    }
    if (!chosen) { chosen = combined[0].item; chosenIdx = 0 }

    if (!usedIds.has(chosen.id)) {
      feed.push(chosen)
      usedIds.add(chosen.id)
    }
    combined.splice(chosenIdx, 1)
  }

  return feed
}

export function resetScores() {
  const fresh = {
    ...DEFAULT_SCORES,
    categories: { ...DEFAULT_SCORES.categories },
    types: { ...DEFAULT_SCORES.types },
    seen: [],
  }
  saveScores(fresh)
  return fresh
}
