import { useState, useEffect } from 'react'
import styles from './InstallBanner.module.css'

export default function InstallBanner() {
  const [prompt, setPrompt] = useState(null)
  const [show, setShow] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    // Check if user already dismissed or installed
    if (localStorage.getItem('skillscroll_install_dismissed')) return

    const handler = (e) => {
      e.preventDefault()
      setPrompt(e)
      setShow(true)
    }

    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  async function install() {
    if (!prompt) return
    prompt.prompt()
    const { outcome } = await prompt.userChoice
    if (outcome === 'accepted') {
      setShow(false)
      localStorage.setItem('skillscroll_install_dismissed', '1')
    }
  }

  function dismiss() {
    setShow(false)
    setDismissed(true)
    localStorage.setItem('skillscroll_install_dismissed', '1')
  }

  if (!show || dismissed) return null

  return (
    <div className={styles.banner}>
      <div className={styles.inner}>
        <span className={styles.icon}>📲</span>
        <div className={styles.text}>
          <strong>Install SkillScroll</strong>
          <span>Add to home screen for the full app experience</span>
        </div>
        <div className={styles.btns}>
          <button className={styles.installBtn} onClick={install}>Install</button>
          <button className={styles.dismissBtn} onClick={dismiss}>✕</button>
        </div>
      </div>
    </div>
  )
}
