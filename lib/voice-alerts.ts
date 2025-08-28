// Voice alert system for Digital Sarpanch
export class VoiceAlertSystem {
  private synthesis: SpeechSynthesis | null = null
  private isEnabled = true

  constructor() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      this.synthesis = window.speechSynthesis
    }
  }

  setEnabled(enabled: boolean) {
    this.isEnabled = enabled
  }

  isSupported(): boolean {
    return this.synthesis !== null
  }

  speak(message: string, options: { priority?: "low" | "medium" | "high"; village?: string } = {}) {
    if (!this.synthesis || !this.isEnabled) return

    // Cancel any ongoing speech for high priority alerts
    if (options.priority === "high") {
      this.synthesis.cancel()
    }

    const utterance = new SpeechSynthesisUtterance()

    // Format message for better speech
    const formattedMessage = this.formatMessageForSpeech(message, options.village)
    utterance.text = formattedMessage

    // Configure voice settings based on priority
    switch (options.priority) {
      case "high":
        utterance.rate = 0.9
        utterance.pitch = 1.1
        utterance.volume = 1.0
        break
      case "medium":
        utterance.rate = 1.0
        utterance.pitch = 1.0
        utterance.volume = 0.8
        break
      default:
        utterance.rate = 1.1
        utterance.pitch = 0.9
        utterance.volume = 0.7
    }

    // Use a clear, professional voice if available
    const voices = this.synthesis.getVoices()
    const preferredVoice = voices.find(
      (voice) => voice.lang.startsWith("en") && (voice.name.includes("Google") || voice.name.includes("Microsoft")),
    )
    if (preferredVoice) {
      utterance.voice = preferredVoice
    }

    this.synthesis.speak(utterance)
  }

  private formatMessageForSpeech(message: string, village?: string): string {
    // Remove emojis and special characters
    let cleanMessage = message.replace(/[🚨📢🐛⚡📉💧🤝📞📱]/gu, "")

    // Add village context if provided
    if (village) {
      cleanMessage = `Alert for ${village}: ${cleanMessage}`
    }

    // Replace technical terms with more natural speech
    cleanMessage = cleanMessage
      .replace(/kW/g, "kilowatts")
      .replace(/mm/g, "millimeters")
      .replace(/pct/g, "percent")
      .replace(/AI/g, "A I")
      .replace(/SMS/g, "S M S")

    return cleanMessage
  }

  // Predefined alert messages for common scenarios
  announceScenarioTrigger(scenario: string, village: string) {
    const messages = {
      drought: `Drought stress scenario activated for ${village}. Irrigation scheduling and farmer alerts have been initiated.`,
      pest: `Pest outbreak detected in ${village}. Agricultural officers have been notified for immediate intervention.`,
      power: `Power outage reported in ${village}. Pump usage has been deferred and farmers have been notified.`,
      market: `Market price alert for ${village}. Crop aggregation and group selling recommendations are being prepared.`,
    }

    const message = messages[scenario as keyof typeof messages] || `Scenario ${scenario} triggered for ${village}`
    this.speak(message, { priority: "high", village })
  }

  announceSystemStatus(status: string) {
    this.speak(`Digital Sarpanch system ${status}`, { priority: "medium" })
  }
}

// Global instance
export const voiceAlerts = new VoiceAlertSystem()
