import { useEffect, useId, useState } from 'react'
import { Html5Qrcode } from 'html5-qrcode'

function QrCameraScanner({ onScan }) {
  const elementId = `fileway-qr-${useId().replace(/:/g, '')}`
  const [error, setError] = useState('')

  useEffect(() => {
    const scanner = new Html5Qrcode(elementId, { verbose: false })
    let isActive = true
    let hasDecoded = false

    const startPromise = scanner.start(
      { facingMode: 'environment' },
      { fps: 10, qrbox: { width: 240, height: 240 } },
      async (decodedText) => {
        if (!isActive || hasDecoded) return
        hasDecoded = true
        try {
          if (scanner.isScanning) await scanner.stop()
          await scanner.clear()
          if (isActive) onScan(decodedText)
        } catch {
          if (isActive) {
            setError('Kamerani to‘xtatishda xatolik yuz berdi.')
          }
        }
      },
      () => {},
    ).catch((startError) => {
      if (isActive) {
        setError(
          startError instanceof Error
            ? startError.message
            : 'Kamerani ishga tushirib bo‘lmadi.',
        )
      }
    })

    return () => {
      isActive = false
      startPromise
        .then(async () => {
          if (scanner.isScanning) await scanner.stop()
          await scanner.clear()
        })
        .catch((cleanupError) => {
          console.error('QR skanerini yopishda xatolik:', cleanupError)
        })
    }
  }, [elementId, onScan])

  return (
    <div>
      <div
        id={elementId}
        className="overflow-hidden rounded-2xl bg-slate-950"
      />
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}

export default QrCameraScanner
