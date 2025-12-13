import React, { useCallback, useEffect, useMemo, useState } from 'react'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

function isStandaloneDisplayMode() {
  const nav = navigator as unknown as { standalone?: boolean }
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.matchMedia?.('(display-mode: fullscreen)').matches ||
    nav.standalone === true
  )
}

export function InstallPrompt() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null)
  const [dismissed, setDismissed] = useState(false)

  const installed = useMemo(() => isStandaloneDisplayMode(), [])

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault()
      setDeferred(e as BeforeInstallPromptEvent)
    }

    const onInstalled = () => {
      setDeferred(null)
      setDismissed(true)
    }

    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onInstalled)

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  const onInstall = useCallback(async () => {
    if (!deferred) return

    await deferred.prompt()
    const choice = await deferred.userChoice

    if (choice.outcome === 'accepted') {
      setDeferred(null)
      setDismissed(true)
    }
  }, [deferred])

  if (installed || dismissed || !deferred) return null

  return (
    <div className="bg-blue-50 border-b border-blue-100">
      <div className="container mx-auto px-4 md:px-6 py-3 flex items-center justify-between gap-3">
        <div>
          <div className="font-semibold text-aviation-darkblue">Install AeroTrack</div>
          <div className="text-sm text-gray-700">Add it to your home screen for offline support.</div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setDismissed(true)} className="btn btn-secondary">
            Not now
          </button>
          <button onClick={onInstall} className="btn btn-primary">
            Install
          </button>
        </div>
      </div>
    </div>
  )
}
