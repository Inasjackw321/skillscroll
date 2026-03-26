// Run once with: node generate-icons.js
// Generates PNG icons from SVG using canvas (or writes SVG directly if canvas unavailable)
import { writeFileSync } from 'fs'

// Write SVG icons that browsers can use as fallback
const svg192 = `<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="0 0 192 192">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#6c63ff"/>
      <stop offset="100%" stop-color="#00bcd4"/>
    </linearGradient>
  </defs>
  <rect width="192" height="192" rx="40" fill="url(#g)"/>
  <text x="96" y="120" font-size="88" text-anchor="middle" font-family="Arial">📜</text>
</svg>`

const svg512 = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#6c63ff"/>
      <stop offset="100%" stop-color="#00bcd4"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="100" fill="url(#g)"/>
  <text x="256" y="320" font-size="240" text-anchor="middle" font-family="Arial">📜</text>
</svg>`

writeFileSync('public/icon-192.svg', svg192)
writeFileSync('public/icon-512.svg', svg512)
console.log('SVG icons written.')
