"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Navigation } from "@/components/navigation"
import { voiceAlerts } from "@/lib/voice-alerts"
import {
  Droplets,
  Zap,
  Bug,
  TrendingDown,
  Play,
  AlertTriangle,
  CheckCircle,
  Clock,
  MapPin,
  Activity,
  Volume2,
} from "lucide-react"

interface Village {
  id: string
  name: string
  district: string
  state: string
  crop: string
}

interface ScenarioResult {
  success: boolean
  message: string
  timestamp: Date
}

interface LogEntry {
  id: number
  timestamp: string
  villageId: string
  actionType: string
  message: string
}

export default function DemoScenarios() {
  const [villages, setVillages] = useState<Village[]>([])
  const [selectedVillageId, setSelectedVillageId] = useState<string>("")
  const [loading, setLoading] = useState(true)
  const [triggering, setTriggering] = useState<string>("")
  const [results, setResults] = useState<Record<string, ScenarioResult>>({})
  const [recentLogs, setRecentLogs] = useState<LogEntry[]>([])

  const scenarios = [
    {
      id: "drought",
      title: "Drought Stress",
      description: "Simulate severe water shortage conditions",
      icon: Droplets,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      details:
        "Reduces soil moisture to 12% and groundwater to 8.0m. Triggers irrigation scheduling and bulk voice alerts.",
    },
    {
      id: "pest",
      title: "Pest Outbreak",
      description: "Simulate high pest activity in crops",
      icon: Bug,
      color: "text-red-600",
      bgColor: "bg-red-50",
      details: "Increases pest index to 75. Triggers pest alerts and escalation to agricultural officers.",
    },
    {
      id: "power",
      title: "Power Outage",
      description: "Simulate electrical grid failure",
      icon: Zap,
      color: "text-yellow-600",
      bgColor: "bg-yellow-50",
      details:
        "Activates power outage flag and increases pump usage to 25kW. Triggers usage deferral and farmer notifications.",
    },
    {
      id: "market",
      title: "Market Crash",
      description: "Simulate sudden price drop in crops",
      icon: TrendingDown,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
      details: "Reduces market price by 40%. Triggers aggregation suggestions and group selling recommendations.",
    },
    {
      id: "flood",
      title: "Flood Alert",
      description: "Simulate heavy rainfall and flooding",
      icon: AlertTriangle,
      color: "text-cyan-600",
      bgColor: "bg-cyan-50",
      details:
        "Sets rainfall to 120mm/24h and soil moisture to 85%. Triggers evacuation warnings and emergency broadcasts.",
    },
  ]

  useEffect(() => {
    fetchVillages()
    fetchRecentLogs()

    // Set up real-time log updates
    const eventSource = new EventSource("http://localhost:3000/api/v1/logs/stream")
    eventSource.onmessage = (event) => {
      try {
        const logEntry = JSON.parse(event.data)
        if (logEntry.type !== "connected") {
          setRecentLogs((prev) => [logEntry, ...prev.slice(0, 9)])
        }
      } catch (error) {
        console.error("Error parsing SSE data:", error)
      }
    }

    return () => {
      eventSource.close()
    }
  }, [])

  const fetchVillages = async () => {
    try {
      const response = await fetch("http://localhost:3000/api/v1/villages")
      if (response.ok) {
        const data = await response.json()
        setVillages(data)
        if (data.length > 0) {
          setSelectedVillageId(data[0].id)
        }
      }
    } catch (error) {
      console.error("Failed to fetch villages:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchRecentLogs = async () => {
    try {
      const response = await fetch("http://localhost:3000/api/v1/logs")
      if (response.ok) {
        const data = await response.json()
        setRecentLogs(data.slice(0, 10))
      }
    } catch (error) {
      console.error("Failed to fetch logs:", error)
    }
  }

  const triggerScenario = async (scenarioId: string) => {
    if (!selectedVillageId) {
      alert("Please select a village first")
      return
    }

    setTriggering(scenarioId)

    const selectedVillage = villages.find((v) => v.id === selectedVillageId)
    if (selectedVillage) {
      voiceAlerts.announceScenarioTrigger(scenarioId, selectedVillage.name)
    }

    try {
      const response = await fetch("http://localhost:3000/api/v1/sim/trigger", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          scenario: scenarioId,
          villageId: selectedVillageId,
        }),
      })

      const result = await response.json()
      setResults((prev) => ({
        ...prev,
        [scenarioId]: {
          success: response.ok,
          message: result.message || result.error,
          timestamp: new Date(),
        },
      }))

      if (response.ok) {
        voiceAlerts.speak(`${scenarioId} scenario successfully triggered`, { priority: "medium" })
      } else {
        voiceAlerts.speak(`Failed to trigger ${scenarioId} scenario`, { priority: "high" })
      }

      // Clear result after 10 seconds
      setTimeout(() => {
        setResults((prev) => {
          const newResults = { ...prev }
          delete newResults[scenarioId]
          return newResults
        })
      }, 10000)
    } catch (error) {
      setResults((prev) => ({
        ...prev,
        [scenarioId]: {
          success: false,
          message: "Failed to trigger scenario",
          timestamp: new Date(),
        },
      }))

      voiceAlerts.speak("Network error occurred while triggering scenario", { priority: "high" })
    } finally {
      setTriggering("")
    }
  }

  const getActionTypeBadge = (actionType: string) => {
    switch (actionType) {
      case "Auto-Action":
        return <Badge className="bg-accent text-accent-foreground">Auto-Action</Badge>
      case "Notification":
        return <Badge variant="secondary">Notification</Badge>
      case "Escalation":
        return <Badge variant="destructive">Escalation</Badge>
      default:
        return <Badge variant="outline">{actionType}</Badge>
    }
  }

  const selectedVillage = villages.find((v) => v.id === selectedVillageId)

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <Activity className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
            <p className="text-muted-foreground">Loading demo scenarios...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Demo Scenarios</h1>
          <p className="text-muted-foreground">
            Trigger emergency scenarios to see how the Digital Sarpanch AI responds with automated actions
          </p>
          <div className="flex items-center gap-2 mt-2">
            <Volume2 className="h-4 w-4 text-accent" />
            <span className="text-sm text-muted-foreground">Voice alerts enabled for scenario feedback</span>
          </div>
        </div>

        {/* Village Selection */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Target Village
            </CardTitle>
            <CardDescription>Select the village where you want to simulate the emergency scenario</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <Select value={selectedVillageId} onValueChange={setSelectedVillageId}>
                <SelectTrigger className="w-[300px]">
                  <SelectValue placeholder="Select a village" />
                </SelectTrigger>
                <SelectContent>
                  {villages.map((village) => (
                    <SelectItem key={village.id} value={village.id}>
                      {village.name}, {village.district}, {village.state}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedVillage && (
                <div className="text-sm text-muted-foreground">
                  Primary crop: <span className="font-medium capitalize">{selectedVillage.crop}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Scenario Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {scenarios.map((scenario) => {
            const Icon = scenario.icon
            const result = results[scenario.id]
            const isTriggering = triggering === scenario.id

            return (
              <Card key={scenario.id} className="relative overflow-hidden hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${scenario.bgColor} transition-transform hover:scale-110`}>
                      <Icon className={`h-6 w-6 ${scenario.color}`} />
                    </div>
                    {scenario.title}
                  </CardTitle>
                  <CardDescription>{scenario.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">{scenario.details}</p>

                  <Button
                    onClick={() => triggerScenario(scenario.id)}
                    disabled={!selectedVillageId || isTriggering}
                    className={`w-full transition-all ${
                      result?.success ? "bg-accent hover:bg-accent/90" : "hover:scale-105"
                    }`}
                    variant={result?.success ? "default" : "outline"}
                  >
                    {isTriggering ? (
                      <>
                        <Clock className="h-4 w-4 mr-2 animate-spin" />
                        Triggering...
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 mr-2" />
                        Trigger {scenario.title}
                      </>
                    )}
                  </Button>

                  {result && (
                    <Alert
                      className={`mt-4 animate-in slide-in-from-top-2 ${
                        result.success ? "border-accent bg-accent/5" : "border-destructive bg-destructive/5"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {result.success ? (
                          <CheckCircle className="h-4 w-4 text-accent" />
                        ) : (
                          <AlertTriangle className="h-4 w-4 text-destructive" />
                        )}
                        <AlertDescription className="text-sm">{result.message}</AlertDescription>
                      </div>
                    </Alert>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Real-time Logs */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Real-time AI Actions
            </CardTitle>
            <CardDescription>Live stream of AI agent responses to triggered scenarios</CardDescription>
          </CardHeader>
          <CardContent>
            {recentLogs.length > 0 ? (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {recentLogs.map((log) => (
                  <div key={log.id} className="flex items-start gap-3 p-3 border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        {getActionTypeBadge(log.actionType)}
                        <span className="text-xs text-muted-foreground">
                          {new Date(log.timestamp).toLocaleTimeString()}
                        </span>
                        <Badge variant="outline" className="text-xs">
                          {log.villageId}
                        </Badge>
                      </div>
                      <p className="text-sm">{log.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Activity className="h-8 w-8 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">No recent AI actions. Trigger a scenario to see live responses.</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Instructions */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>How to Use Demo Scenarios</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium mb-2">Steps:</h4>
                <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
                  <li>Select a target village from the dropdown</li>
                  <li>Choose a scenario to simulate</li>
                  <li>Click the trigger button</li>
                  <li>Watch the real-time AI responses below</li>
                  <li>Check the Village Explorer for updated sensor data</li>
                </ol>
              </div>
              <div>
                <h4 className="font-medium mb-2">What Happens:</h4>
                <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                  <li>Sensor values are immediately updated</li>
                  <li>AI agent analyzes the new conditions</li>
                  <li>Automated actions are triggered</li>
                  <li>Notifications are sent to farmers</li>
                  <li>Escalations occur when necessary</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
