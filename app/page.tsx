"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Droplets, Zap, Bug, TrendingUp, MapPin, Activity } from "lucide-react"
import { Navigation } from "@/components/navigation"
import { voiceAlerts } from "@/lib/voice-alerts"

interface Village {
  id: string
  name: string
  district: string
  state: string
  crop: string
  rainfall_mm_24h: number
  soil_moisture_pct: number
  groundwater_level_m: number
  power_outage_flag: boolean
  pump_usage_kw: number
  crop_stage: string
  pest_index: number
  mandi_price: number
  last_updated: string
}

interface LogEntry {
  id: number
  timestamp: string
  villageId: string
  actionType: string
  message: string
}

export default function Dashboard() {
  const [villages, setVillages] = useState<Village[]>([])
  const [recentLogs, setRecentLogs] = useState<LogEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
    const interval = setInterval(fetchDashboardData, 30000) // Refresh every 30 seconds

    setTimeout(() => {
      voiceAlerts.announceSystemStatus("online and monitoring villages")
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  const fetchDashboardData = async () => {
    try {
      const [villagesRes, logsRes] = await Promise.all([
        fetch("http://localhost:3000/api/v1/villages"),
        fetch("http://localhost:3000/api/v1/logs"),
      ])

      if (villagesRes.ok && logsRes.ok) {
        const villagesData = await villagesRes.json()
        const logsData = await logsRes.json()

        // Fetch detailed data for each village
        const detailedVillages = await Promise.all(
          villagesData.map(async (village: any) => {
            const stateRes = await fetch(`http://localhost:3000/api/v1/village/${village.id}/state`)
            return stateRes.ok ? await stateRes.json() : village
          }),
        )

        setVillages(detailedVillages)
        setRecentLogs(logsData.slice(0, 5))
      }
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error)
    } finally {
      setLoading(false)
    }
  }

  const calculateOverallMetrics = () => {
    if (villages.length === 0) return { waterStress: 0, pestRisk: 0, powerOutages: 0, avgPrice: 0 }

    const waterStress = villages.filter((v) => v.soil_moisture_pct < 30).length
    const pestRisk = villages.filter((v) => v.pest_index > 50).length
    const powerOutages = villages.filter((v) => v.power_outage_flag).length
    const avgPrice = villages.reduce((sum, v) => sum + v.mandi_price, 0) / villages.length

    return { waterStress, pestRisk, powerOutages, avgPrice }
  }

  const metrics = calculateOverallMetrics()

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

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <Activity className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
            <p className="text-muted-foreground">Loading dashboard data...</p>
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
          <h1 className="text-3xl font-bold text-foreground mb-2">Digital Sarpanch Dashboard</h1>
          <p className="text-muted-foreground">AI-powered rural empowerment and agricultural management</p>
          <div className="flex items-center gap-2 mt-2">
            <div className="w-2 h-2 bg-accent rounded-full animate-pulse"></div>
            <span className="text-sm text-muted-foreground">System online • {villages.length} villages monitored</span>
          </div>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Water Stress</CardTitle>
              <Droplets className="h-4 w-4 text-chart-2" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.waterStress}</div>
              <p className="text-xs text-muted-foreground">villages affected</p>
              {metrics.waterStress > 0 && (
                <Badge variant="destructive" className="mt-2 text-xs">
                  Attention Required
                </Badge>
              )}
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pest Risk</CardTitle>
              <Bug className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.pestRisk}</div>
              <p className="text-xs text-muted-foreground">high risk areas</p>
              {metrics.pestRisk > 0 && (
                <Badge variant="destructive" className="mt-2 text-xs">
                  Active Monitoring
                </Badge>
              )}
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Power Outages</CardTitle>
              <Zap className="h-4 w-4 text-chart-4" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.powerOutages}</div>
              <p className="text-xs text-muted-foreground">active outages</p>
              {metrics.powerOutages === 0 ? (
                <Badge variant="default" className="mt-2 text-xs bg-accent">
                  All Systems Normal
                </Badge>
              ) : (
                <Badge variant="destructive" className="mt-2 text-xs">
                  Service Disrupted
                </Badge>
              )}
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Market Price</CardTitle>
              <TrendingUp className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{Math.round(metrics.avgPrice)}</div>
              <p className="text-xs text-muted-foreground">per quintal</p>
              <Badge variant="outline" className="mt-2 text-xs">
                Market Active
              </Badge>
            </CardContent>
          </Card>
        </div>

        {/* Villages Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Village Status
              </CardTitle>
              <CardDescription>Current status of all monitored villages</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {villages.map((village) => (
                  <div key={village.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <h4 className="font-medium">{village.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        {village.district}, {village.state}
                      </p>
                      <p className="text-xs text-muted-foreground">Crop: {village.crop}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <div className="flex gap-1">
                        {village.soil_moisture_pct < 30 && (
                          <Badge variant="destructive" className="text-xs">
                            Water Stress
                          </Badge>
                        )}
                        {village.pest_index > 50 && (
                          <Badge variant="destructive" className="text-xs">
                            Pest Risk
                          </Badge>
                        )}
                        {village.power_outage_flag && (
                          <Badge variant="secondary" className="text-xs">
                            Power Out
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">₹{village.mandi_price}/quintal</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Recent AI Actions
              </CardTitle>
              <CardDescription>Latest automated actions by the Digital Sarpanch AI</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentLogs.map((log) => (
                  <div key={log.id} className="flex items-start gap-3 p-3 border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        {getActionTypeBadge(log.actionType)}
                        <span className="text-xs text-muted-foreground">
                          {new Date(log.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-sm">{log.message}</p>
                      <p className="text-xs text-muted-foreground mt-1">Village: {log.villageId}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Access key features and tools</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4">
              <Button
                className="bg-primary text-primary-foreground hover:bg-primary/90 hover:scale-105 transition-transform"
                onClick={() => (window.location.href = "/villages")}
              >
                View All Villages
              </Button>
              <Button
                variant="outline"
                className="hover:scale-105 transition-transform bg-transparent"
                onClick={() => (window.location.href = "/scenarios")}
              >
                Run Demo Scenarios
              </Button>
              <Button
                variant="outline"
                className="hover:scale-105 transition-transform bg-transparent"
                onClick={() => (window.location.href = "/logs")}
              >
                View Detailed Logs
              </Button>
              <Button
                variant="outline"
                className="hover:scale-105 transition-transform bg-transparent"
                onClick={() => voiceAlerts.speak("Generating comprehensive village reports", { priority: "medium" })}
              >
                Generate Reports
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
