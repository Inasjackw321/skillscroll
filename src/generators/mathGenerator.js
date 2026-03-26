// Procedural math problem generator — infinite unique problems

let _idCounter = 0
const uid = () => `mg_${Date.now()}_${++_idCounter}_${Math.floor(Math.random() * 99999)}`

function rnd(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

// Round to avoid floating point noise
function round(n, dp = 2) {
  return parseFloat(n.toFixed(dp))
}

// ─── Problem type generators ──────────────────────────────────────────────────

const generators = [

  // 1. Addition
  () => {
    const a = rnd(12, 999), b = rnd(12, 999)
    return {
      emoji: '➕', difficulty: 'easy',
      question: `What is ${a} + ${b}?`,
      answer: a + b,
      hint: `Break it into parts: (${Math.floor(a/10)*10} + ${Math.floor(b/10)*10}) + (${a%10} + ${b%10})`,
      explanation: `${a} + ${b} = ${a + b}`,
    }
  },

  // 2. Subtraction
  () => {
    const b = rnd(15, 500), a = rnd(b + 1, b + 500)
    return {
      emoji: '➖', difficulty: 'easy',
      question: `What is ${a} − ${b}?`,
      answer: a - b,
      hint: `Round ${b} up to ${Math.ceil(b/10)*10}, subtract, then adjust.`,
      explanation: `${a} − ${b} = ${a - b}`,
    }
  },

  // 3. Multiplication
  () => {
    const a = rnd(3, 25), b = rnd(3, 25)
    return {
      emoji: '✖️', difficulty: 'easy',
      question: `What is ${a} × ${b}?`,
      answer: a * b,
      hint: `${a} × ${b} = ${a} × ${Math.floor(b/10)*10 || b} + ${a} × ${b % 10 || 0}`.replace('× 0', '').trim(),
      explanation: `${a} × ${b} = ${a * b}`,
    }
  },

  // 4. Division (exact)
  () => {
    const b = rnd(2, 20), ans = rnd(2, 50)
    const a = b * ans
    return {
      emoji: '➗', difficulty: 'easy',
      question: `What is ${a} ÷ ${b}?`,
      answer: ans,
      hint: `Think: ${b} × ? = ${a}`,
      explanation: `${a} ÷ ${b} = ${ans}. Check: ${b} × ${ans} = ${a} ✓`,
    }
  },

  // 5. Percentage of a number
  () => {
    const pcts = [5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 80]
    const p = pick(pcts), n = rnd(2, 20) * 10
    const ans = round(p * n / 100)
    return {
      emoji: '💯', difficulty: 'easy',
      question: `What is ${p}% of ${n}?`,
      answer: ans,
      hint: `${p}% = ${p}/100. Multiply: ${n} × ${p} ÷ 100`,
      explanation: `${p}% of ${n} = ${n} × ${p}/100 = ${ans}`,
    }
  },

  // 6. Find the percentage
  () => {
    const total = pick([50, 100, 200, 250, 400, 500, 1000])
    const pct = pick([5, 10, 15, 20, 25, 40, 50, 75])
    const part = total * pct / 100
    return {
      emoji: '📊', difficulty: 'medium',
      question: `${part} is what percentage of ${total}?`,
      answer: pct,
      hint: `Divide ${part} by ${total}, then multiply by 100.`,
      explanation: `(${part} ÷ ${total}) × 100 = ${pct}%`,
    }
  },

  // 7. Linear equation (ax + b = c)
  () => {
    const x = rnd(1, 20), a = rnd(2, 10), b = rnd(1, 30)
    const c = a * x + b
    return {
      emoji: '🔣', difficulty: 'medium',
      question: `Solve for x: ${a}x + ${b} = ${c}`,
      answer: x,
      hint: `First subtract ${b} from both sides: ${a}x = ${c - b}`,
      explanation: `${a}x + ${b} = ${c} → ${a}x = ${c - b} → x = ${c - b}/${a} = ${x}`,
    }
  },

  // 8. Linear equation with subtraction (ax - b = c)
  () => {
    const x = rnd(2, 20), a = rnd(2, 10), b = rnd(1, 20)
    const c = a * x - b
    return {
      emoji: '🔣', difficulty: 'medium',
      question: `Solve for x: ${a}x − ${b} = ${c}`,
      answer: x,
      hint: `Add ${b} to both sides first: ${a}x = ${c + b}`,
      explanation: `${a}x − ${b} = ${c} → ${a}x = ${c + b} → x = ${(c + b) / a} = ${x}`,
    }
  },

  // 9. Area of rectangle
  () => {
    const w = rnd(3, 30), h = rnd(3, 30)
    return {
      emoji: '📐', difficulty: 'easy',
      question: `What is the area of a rectangle with width ${w} cm and height ${h} cm?`,
      answer: w * h,
      hint: `Area = width × height`,
      explanation: `Area = ${w} × ${h} = ${w * h} cm²`,
    }
  },

  // 10. Perimeter of rectangle
  () => {
    const w = rnd(3, 30), h = rnd(3, 30)
    return {
      emoji: '📏', difficulty: 'easy',
      question: `What is the perimeter of a rectangle with width ${w} m and height ${h} m?`,
      answer: 2 * (w + h),
      hint: `Perimeter = 2 × (width + height)`,
      explanation: `P = 2 × (${w} + ${h}) = 2 × ${w + h} = ${2 * (w + h)} m`,
    }
  },

  // 11. Area of triangle
  () => {
    const b = rnd(2, 20) * 2, h = rnd(2, 20) * 2
    return {
      emoji: '🔺', difficulty: 'easy',
      question: `What is the area of a triangle with base ${b} cm and height ${h} cm?`,
      answer: (b * h) / 2,
      hint: `Area = ½ × base × height`,
      explanation: `Area = ½ × ${b} × ${h} = ${b * h / 2} cm²`,
    }
  },

  // 12. Circle area
  () => {
    const r = rnd(2, 15)
    const ans = round(Math.PI * r * r)
    return {
      emoji: '⭕', difficulty: 'medium',
      question: `What is the area of a circle with radius ${r} cm? (give answer to 2 decimal places, use π ≈ 3.14159)`,
      answer: ans,
      acceptRange: [round(ans - 0.1), round(ans + 0.1)],
      hint: `Area = π × r² = π × ${r}²`,
      explanation: `A = π × ${r}² = π × ${r * r} ≈ ${ans} cm²`,
    }
  },

  // 13. Pythagorean theorem (3-4-5 multiples + random)
  () => {
    const triples = [[3,4,5],[5,12,13],[8,15,17],[7,24,25],[9,40,41],[6,8,10],[9,12,15],[12,16,20]]
    const [a, b, c] = pick(triples)
    const k = rnd(1, 4)
    return {
      emoji: '📐', difficulty: 'medium',
      question: `A right triangle has legs of length ${a*k} and ${b*k}. What is the hypotenuse?`,
      answer: c * k,
      hint: `Use the Pythagorean theorem: a² + b² = c²`,
      explanation: `(${a*k})² + (${b*k})² = ${(a*k)**2} + ${(b*k)**2} = ${(c*k)**2}. √${(c*k)**2} = ${c*k}`,
    }
  },

  // 14. Powers / squares
  () => {
    const base = rnd(2, 20), exp = pick([2, 3])
    const ans = Math.pow(base, exp)
    return {
      emoji: '⚡', difficulty: 'medium',
      question: `What is ${base}${exp === 2 ? '²' : '³'}?`,
      answer: ans,
      hint: exp === 2 ? `${base} × ${base}` : `${base} × ${base} × ${base}`,
      explanation: `${base}^${exp} = ${Array(exp).fill(base).join(' × ')} = ${ans}`,
    }
  },

  // 15. Square roots (perfect squares)
  () => {
    const ans = rnd(2, 30)
    return {
      emoji: '√', difficulty: 'medium',
      question: `What is √${ans * ans}?`,
      answer: ans,
      hint: `Think: what number × itself = ${ans * ans}?`,
      explanation: `√${ans * ans} = ${ans} because ${ans} × ${ans} = ${ans * ans}`,
    }
  },

  // 16. Speed / distance / time
  () => {
    const type = rnd(1, 3)
    if (type === 1) {
      const s = pick([30, 40, 50, 60, 80, 100, 120]), t = rnd(1, 5)
      return {
        emoji: '🚗', difficulty: 'medium',
        question: `A car travels at ${s} km/h for ${t} hour${t > 1 ? 's' : ''}. How far does it travel?`,
        answer: s * t,
        hint: `Distance = Speed × Time`,
        explanation: `D = ${s} × ${t} = ${s * t} km`,
      }
    } else if (type === 2) {
      const d = pick([60, 80, 100, 120, 150, 200, 240, 300]), s = pick([20, 30, 40, 50, 60])
      const t = d / s
      return {
        emoji: '⏱️', difficulty: 'medium',
        question: `A train travels ${d} km at ${s} km/h. How many hours does it take?`,
        answer: t,
        hint: `Time = Distance ÷ Speed`,
        explanation: `T = ${d} ÷ ${s} = ${t} hours`,
      }
    } else {
      const d = rnd(2, 10) * 50, t = rnd(2, 5)
      const s = d / t
      return {
        emoji: '🏃', difficulty: 'medium',
        question: `Someone travels ${d} km in ${t} hours. What is their average speed in km/h?`,
        answer: s,
        hint: `Speed = Distance ÷ Time`,
        explanation: `S = ${d} ÷ ${t} = ${s} km/h`,
      }
    }
  },

  // 17. Simple interest
  () => {
    const p = pick([100, 200, 500, 1000, 2000]), r = pick([2, 3, 4, 5, 6, 8, 10])
    const t = rnd(1, 5)
    const interest = round(p * r * t / 100)
    return {
      emoji: '💰', difficulty: 'medium',
      question: `What is the simple interest on £${p} at ${r}% per year for ${t} year${t > 1 ? 's' : ''}?`,
      answer: interest,
      hint: `I = P × R × T / 100`,
      explanation: `I = ${p} × ${r} × ${t} / 100 = £${interest}`,
    }
  },

  // 18. Compound interest
  () => {
    const p = pick([100, 200, 500, 1000]), r = pick([5, 8, 10, 12])
    const n = rnd(2, 4)
    const ans = round(p * Math.pow(1 + r / 100, n))
    return {
      emoji: '📈', difficulty: 'hard',
      question: `£${p} is invested at ${r}% compound interest per year. What is the total after ${n} years? (to 2 d.p.)`,
      answer: ans,
      acceptRange: [round(ans - 0.5), round(ans + 0.5)],
      hint: `A = P × (1 + r/100)ⁿ`,
      explanation: `A = ${p} × (1 + ${r}/100)^${n} = ${p} × ${round((1 + r/100)**n, 4)} ≈ £${ans}`,
    }
  },

  // 19. Ratio simplification
  () => {
    const k = rnd(2, 8), a = rnd(1, 8), b = rnd(1, 8)
    // avoid a === b
    const bAdj = b === a ? b + 1 : b
    return {
      emoji: '⚖️', difficulty: 'easy',
      question: `Simplify the ratio ${a * k} : ${bAdj * k}`,
      answer: `${a}:${bAdj}`,
      isText: true,
      hint: `Find the HCF of ${a * k} and ${bAdj * k}, then divide both by it.`,
      explanation: `HCF(${a * k}, ${bAdj * k}) = ${k}. Divide both: ${a * k}/${k} : ${bAdj * k}/${k} = ${a}:${bAdj}`,
    }
  },

  // 20. Fractions addition
  () => {
    const denoms = [2, 3, 4, 5, 6, 8, 10, 12]
    const d1 = pick(denoms), d2 = pick(denoms)
    const n1 = rnd(1, d1 - 1), n2 = rnd(1, d2 - 1)
    const lcd = (d1 * d2) / gcd(d1, d2)
    const numSum = n1 * (lcd / d1) + n2 * (lcd / d2)
    const g = gcd(numSum, lcd)
    const rn = numSum / g, rd = lcd / g
    const ansStr = rd === 1 ? `${rn}` : `${rn}/${rd}`
    return {
      emoji: '🔢', difficulty: 'medium',
      question: `Calculate: ${n1}/${d1} + ${n2}/${d2} (give as a simplified fraction or whole number)`,
      answer: ansStr,
      isText: true,
      hint: `Find a common denominator first. LCD = ${lcd}`,
      explanation: `${n1}/${d1} + ${n2}/${d2} = ${n1*(lcd/d1)}/${lcd} + ${n2*(lcd/d2)}/${lcd} = ${numSum}/${lcd} = ${ansStr}`,
    }
  },

  // 21. Mean of a list
  () => {
    const count = rnd(4, 7)
    const nums = Array.from({ length: count }, () => rnd(1, 30))
    const sum = nums.reduce((a, b) => a + b, 0)
    const mean = round(sum / count)
    return {
      emoji: '📊', difficulty: 'easy',
      question: `Find the mean of: ${nums.join(', ')}`,
      answer: mean,
      acceptRange: [mean - 0.05, mean + 0.05],
      hint: `Mean = sum of all values ÷ number of values`,
      explanation: `Sum = ${nums.join(' + ')} = ${sum}. Mean = ${sum} ÷ ${count} = ${mean}`,
    }
  },

  // 22. Median of a list
  () => {
    const count = pick([5, 7, 9])
    const nums = Array.from({ length: count }, () => rnd(1, 50)).sort((a, b) => a - b)
    const median = nums[Math.floor(count / 2)]
    return {
      emoji: '📉', difficulty: 'medium',
      question: `Find the median of: ${nums.join(', ')}`,
      answer: median,
      hint: `Sort the values (already sorted) and find the middle one.`,
      explanation: `Sorted: ${nums.join(', ')}. Middle value (position ${Math.floor(count/2)+1} of ${count}) = ${median}`,
    }
  },

  // 23. Probability
  () => {
    const scenarios = [
      () => { const n = rnd(2, 6); return { q: `A bag has ${n} red balls and ${6 - n} blue balls. What is the probability of picking a red ball? (as a fraction)`, a: `${n}/6`, e: `${n} red out of ${6} total. P(red) = ${n}/6` } },
      () => { const sides = pick([4, 6, 8, 10, 12]); const target = rnd(1, sides); return { q: `A fair ${sides}-sided die is rolled. What is the probability of rolling a ${target}? (as a fraction)`, a: `1/${sides}`, e: `1 favourable outcome out of ${sides} possible. P = 1/${sides}` } },
      () => { const n = rnd(2, 8), total = rnd(n + 2, n + 10); return { q: `A jar has ${n} green sweets out of ${total} total. What is the probability of picking green? (as a fraction in lowest terms)`, a: (() => { const g = gcd(n, total); return `${n/g}/${total/g}` })(), e: `P = ${n}/${total}${gcd(n,total)>1 ? ` = ${n/gcd(n,total)}/${total/gcd(n,total)}` : ''}` } },
    ]
    const s = pick(scenarios)()
    return {
      emoji: '🎲', difficulty: 'medium',
      question: s.q, answer: s.a, isText: true,
      hint: `Probability = favourable outcomes ÷ total outcomes`,
      explanation: s.e,
    }
  },

  // 24. Number sequences
  () => {
    const type = rnd(1, 4)
    if (type === 1) { // arithmetic
      const start = rnd(1, 20), step = rnd(2, 10)
      const seq = Array.from({ length: 5 }, (_, i) => start + i * step)
      return {
        emoji: '🔢', difficulty: 'easy',
        question: `What is the next term? ${seq.join(', ')}, ___`,
        answer: seq[4] + step,
        hint: `Find the common difference between terms.`,
        explanation: `Each term increases by ${step}. Next: ${seq[4]} + ${step} = ${seq[4] + step}`,
      }
    } else if (type === 2) { // geometric
      const start = rnd(1, 5), ratio = pick([2, 3, 4])
      const seq = Array.from({ length: 5 }, (_, i) => start * Math.pow(ratio, i))
      return {
        emoji: '📈', difficulty: 'medium',
        question: `What is the next term? ${seq.join(', ')}, ___`,
        answer: seq[4] * ratio,
        hint: `Find the common ratio between terms.`,
        explanation: `Each term is multiplied by ${ratio}. Next: ${seq[4]} × ${ratio} = ${seq[4] * ratio}`,
      }
    } else if (type === 3) { // descending
      const start = rnd(50, 100), step = rnd(3, 12)
      const seq = Array.from({ length: 5 }, (_, i) => start - i * step)
      return {
        emoji: '📉', difficulty: 'easy',
        question: `What is the next term? ${seq.join(', ')}, ___`,
        answer: seq[4] - step,
        hint: `Find how much each term decreases by.`,
        explanation: `Each term decreases by ${step}. Next: ${seq[4]} − ${step} = ${seq[4] - step}`,
      }
    } else { // square numbers
      const offset = rnd(0, 5)
      const seq = Array.from({ length: 5 }, (_, i) => (i + 1 + offset) ** 2)
      return {
        emoji: '⬛', difficulty: 'medium',
        question: `What is the next term? ${seq.join(', ')}, ___`,
        answer: (6 + offset) ** 2,
        hint: `These are square numbers starting from ${1+offset}².`,
        explanation: `${1+offset}², ${2+offset}², ... Next: ${6+offset}² = ${(6+offset)**2}`,
      }
    }
  },

  // 25. Volume of cuboid
  () => {
    const l = rnd(2, 15), w = rnd(2, 15), h = rnd(2, 15)
    return {
      emoji: '📦', difficulty: 'medium',
      question: `What is the volume of a cuboid with length ${l} cm, width ${w} cm, and height ${h} cm?`,
      answer: l * w * h,
      hint: `Volume = length × width × height`,
      explanation: `V = ${l} × ${w} × ${h} = ${l * w * h} cm³`,
    }
  },

  // 26. Angles in a polygon
  () => {
    const shapes = [{name:'triangle',n:3},{name:'quadrilateral',n:4},{name:'pentagon',n:5},{name:'hexagon',n:6},{name:'heptagon',n:7},{name:'octagon',n:8},{name:'nonagon',n:9},{name:'decagon',n:10}]
    const {name, n} = pick(shapes)
    const ans = (n - 2) * 180
    return {
      emoji: '📐', difficulty: 'medium',
      question: `What is the sum of interior angles in a ${name}?`,
      answer: ans,
      hint: `Formula: (n − 2) × 180°, where n is the number of sides.`,
      explanation: `(${n} − 2) × 180 = ${n-2} × 180 = ${ans}°`,
    }
  },

  // 27. Factors / multiples
  () => {
    const n = rnd(2, 10) * rnd(2, 10) * rnd(1, 3)
    const factors = []
    for (let i = 1; i <= n; i++) if (n % i === 0) factors.push(i)
    return {
      emoji: '🧩', difficulty: 'easy',
      question: `How many factors does ${n} have?`,
      answer: factors.length,
      hint: `Count all whole numbers that divide ${n} exactly, including 1 and ${n}.`,
      explanation: `Factors of ${n}: ${factors.join(', ')} → ${factors.length} factors`,
    }
  },

  // 28. LCM
  () => {
    const a = rnd(2, 12), b = rnd(2, 12)
    const l = lcm(a, b)
    return {
      emoji: '🔗', difficulty: 'medium',
      question: `What is the Lowest Common Multiple (LCM) of ${a} and ${b}?`,
      answer: l,
      hint: `List multiples of each or use: LCM = (${a} × ${b}) ÷ HCF(${a}, ${b})`,
      explanation: `HCF(${a}, ${b}) = ${gcd(a,b)}. LCM = ${a} × ${b} ÷ ${gcd(a,b)} = ${l}`,
    }
  },

  // 29. Currency / word problem
  () => {
    const item = pick(['book', 'pen', 'notebook', 'mug', 'bottle'])
    const price = round(rnd(1, 20) + 0.99)
    const qty = rnd(2, 8)
    const paid = Math.ceil(price * qty / 10) * 10
    const total = round(price * qty)
    const change = round(paid - total)
    return {
      emoji: '🛒', difficulty: 'easy',
      question: `A ${item} costs £${price.toFixed(2)}. You buy ${qty} and pay with £${paid}. How much change do you get?`,
      answer: round(change),
      acceptRange: [round(change - 0.01), round(change + 0.01)],
      hint: `Total cost = ${qty} × £${price.toFixed(2)}. Change = £${paid} − total cost.`,
      explanation: `Total = ${qty} × £${price.toFixed(2)} = £${total.toFixed(2)}. Change = £${paid} − £${total.toFixed(2)} = £${change.toFixed(2)}`,
    }
  },

  // 30. Prime factorisation
  () => {
    const primes = [2,3,5,7,11,13]
    const p1 = pick(primes), p2 = pick(primes.filter(p => p !== p1))
    const exp1 = pick([1,1,1,2]), exp2 = pick([1,1,2])
    const n = Math.pow(p1, exp1) * Math.pow(p2, exp2)
    const isPrime = (x) => { for(let i=2;i<=Math.sqrt(x);i++) if(x%i===0) return false; return x>1 }
    return {
      emoji: '🔬', difficulty: 'hard',
      question: `Is ${n} a prime number?`,
      answer: isPrime(n) ? 'yes' : 'no',
      isText: true,
      hint: `Try dividing ${n} by small primes: 2, 3, 5, 7...`,
      explanation: isPrime(n)
        ? `${n} is only divisible by 1 and itself — it's prime!`
        : `${n} = ${p1}${exp1>1?'^'+exp1:''} × ${p2}${exp2>1?'^'+exp2:''} — not prime.`,
    }
  },
]

function gcd(a, b) { return b === 0 ? a : gcd(b, a % b) }
function lcm(a, b) { return (a * b) / gcd(a, b) }

/**
 * Generate a single random math problem
 */
export function generateMathProblem() {
  const gen = pick(generators)
  const problem = gen()
  return {
    id: uid(),
    type: 'math',
    category: 'math',
    ...problem,
  }
}

/**
 * Generate a batch of unique math problems
 */
export function generateMathBatch(count = 5) {
  const results = []
  // Shuffle generator order so we don't repeat the same type in a row
  const shuffled = [...generators].sort(() => Math.random() - 0.5)
  let idx = 0
  while (results.length < count) {
    const gen = shuffled[idx % shuffled.length]
    results.push({ id: uid(), type: 'math', category: 'math', ...gen() })
    idx++
  }
  return results
}
