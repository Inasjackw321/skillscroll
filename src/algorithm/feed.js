// SkillScroll Feed Algorithm
// Combines static content + procedural math for an infinite, weighted feed.

import { facts, quizzes, CATEGORIES } from '../data/content.js'
import { extendedFacts, extendedQuizzes } from '../generators/triviaGenerator.js'
import { generateMathBatch } from '../generators/mathGenerator.js'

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
  return {
    ...DEFAULT_SCORES,
    categories: { ...DEFAULT_SCORES.categories },
    types: { ...DEFAULT_SCORES.types },
    seen: [],
  }
}

export function saveScores(scores) {
  try {
    const trimmed = { ...scores, seen: scores.seen.slice(-300) }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed))
  } catch {}
}

// Record engagement events and return updated scores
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
      s.streak = (s.streak || 0) + 1
      break
    case 'dislike':
      s.categories[cat] = Math.max(1, (s.categories[cat] || 10) - 3)
      s.types[type] = Math.max(1, (s.types[type] || 10) - 2)
      s.streak = 0
      break
    case 'correct':
      s.categories[cat] = (s.categories[cat] || 10) + 5
      s.types[type] = (s.types[type] || 10) + 4
      s.streak = (s.streak || 0) + 1
      break
    case 'wrong':
      s.categories[cat] = (s.categories[cat] || 10) + 1
      s.types[type] = (s.types[type] || 10) + 1
      break
    case 'skip':
      s.categories[cat] = Math.max(1, (s.categories[cat] || 10) - 1)
      s.streak = 0
      break
    case 'read':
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

// All static content (facts + quizzes from both pools)
const staticFacts = [...facts, ...extendedFacts]
const staticQuizzes = [...quizzes, ...extendedQuizzes]

/**
 * Generate a feed batch.
 * Math problems are always generated fresh (infinite procedural).
 * Facts and quizzes are pulled from the expanded static pool, with unseen items preferred.
 * Weighting is applied based on category and type scores.
 */
export function generateFeed(scores, count = 10) {
  const seenSet = new Set(scores.seen)

  // Weight function: multiply category × type score
  const weight = (item) =>
    (scores.categories[item.category] || 10) * (scores.types[item.type] || 10)

  // How many of each type to include — weighted by type preference
  const factScore = scores.types.fact || 10
  const mathScore = scores.types.math || 10
  const quizScore = scores.types.quiz || 10
  const typeTotal = factScore + mathScore + quizScore

  const numFacts = Math.max(1, Math.round((factScore / typeTotal) * count))
  const numQuizzes = Math.max(1, Math.round((quizScore / typeTotal) * count))
  const numMath = Math.max(1, count - numFacts - numQuizzes)

  // ── Math (always fresh / procedural) ────────────────────────────────────
  const mathCards = generateMathBatch(numMath)

  // ── Helper: pick N weighted items from a pool ────────────────────────────
  function pickWeighted(pool, n) {
    const unseen = pool.filter(i => !seenSet.has(i.id))
    const source = unseen.length >= n ? unseen : [...pool]

    const result = []
    const remaining = [...source]

    while (result.length < n && remaining.length > 0) {
      const total = remaining.reduce((s, i) => s + weight(i), 0)
      let r = Math.random() * total
      let chosen = null, idx = -1
      for (let i = 0; i < remaining.length; i++) {
        r -= weight(remaining[i])
        if (r <= 0) { chosen = remaining[i]; idx = i; break }
      }
      if (!chosen) { chosen = remaining[0]; idx = 0 }
      result.push(chosen)
      remaining.splice(idx, 1)
    }

    // If we still don't have enough, refill from full pool (recycling)
    while (result.length < n) {
      const idx = Math.floor(Math.random() * pool.length)
      result.push(pool[idx])
    }

    return result
  }

  const factCards = pickWeighted(staticFacts, numFacts)
  const quizCards = pickWeighted(staticQuizzes, numQuizzes)

  // ── Interleave the three types for variety ────────────────────────────────
  const combined = []
  let fi = 0, mi = 0, qi = 0

  while (fi + mi + qi < numFacts + numMath + numQuizzes) {
    // Cycle: fact → math → quiz → fact → ...  (respects counts)
    if (fi < numFacts && factCards[fi]) combined.push(factCards[fi++])
    if (mi < numMath && mathCards[mi]) combined.push(mathCards[mi++])
    if (qi < numQuizzes && quizCards[qi]) combined.push(quizCards[qi++])
  }

  return combined.slice(0, count)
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
