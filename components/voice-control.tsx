"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Volume2, VolumeX } from "lucide-react"
import { voiceAlerts } from "@/lib/voice-alerts"

export function VoiceControl() {
  const [isEnabled, setIsEnabled] = useState(true)
  const [isSupported, setIsSupported] = useState(false)

  useEffect(() => {
    setIsSupported(voiceAlerts.isSupported())
  }, [])

  const toggleVoiceAlerts = () => {
    const newState = !isEnabled
    setIsEnabled(newState)
    voiceAlerts.setEnabled(newState)

    if (newState) {
      voiceAlerts.speak("Voice alerts enabled", { priority: "low" })
    }
  }

  if (!isSupported) {
    return (
      <Badge variant="outline" className="text-xs">
        <VolumeX className="h-3 w-3 mr-1" />
        Voice not supported
      </Badge>
    )
  }

  return (
    <Button onClick={toggleVoiceAlerts} variant="ghost" size="sm" className="flex items-center gap-2">
      {isEnabled ? <Volume2 className="h-4 w-4 text-accent" /> : <VolumeX className="h-4 w-4 text-muted-foreground" />}
      <span className="text-xs">{isEnabled ? "Voice On" : "Voice Off"}</span>
    </Button>
  )
}
