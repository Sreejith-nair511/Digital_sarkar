"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { Navigation } from "@/components/navigation"
import { Droplets, Zap, TrendingUp, MapPin, Activity, Gauge, Sprout, RefreshCw } from "lucide-react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts"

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

interface MarketData {
  villageId: string
  crop: string
  current_price: number
  price_trend: string
  weekly_avg: number
  monthly_avg: number
  last_updated: string
}

interface LogEntry {
  id: number
  timestamp: string
  villageId: string
  actionType: string
  message: string
}

export default function VillageExplorer() {
  const [villages, setVillages] = useState<Village[]>([])
  const [selectedVillageId, setSelectedVillageId] = useState<string>("")
  const [selectedVillage, setSelectedVillage] = useState<Village | null>(null)
  const [marketData, setMarketData] = useState<MarketData | null>(null)
  const [villageLogs, setVillageLogs] = useState<LogEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    fetchVillages()
  }, [])

  useEffect(() => {
    if (selectedVillageId) {
      fetchVillageDetails(selectedVillageId)
    }
  }, [selectedVillageId])

  const fetchVillages = async () => {
    try {
      const response = await fetch("http://localhost:3000/api/v1/villages")
      if (response.ok) {
        const data = await response.json()
        setVillages(data)
        if (data.length > 0 && !selectedVillageId) {
          setSelectedVillageId(data[0].id)
        }
      }
    } catch (error) {
      console.error("Failed to fetch villages:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchVillageDetails = async (villageId: string) => {
    setRefreshing(true)
    try {
      const [stateRes, marketRes, logsRes] = await Promise.all([
        fetch(`http://localhost:3000/api/v1/village/${villageId}/state`),
        fetch(`http://localhost:3000/api/v1/village/${villageId}/market`),
        fetch("http://localhost:3000/api/v1/logs"),
      ])

      if (stateRes.ok) {
        const stateData = await stateRes.json()
        setSelectedVillage(stateData)
      }

      if (marketRes.ok) {
        const marketData = await marketRes.json()
        setMarketData(marketData)
      }

      if (logsRes.ok) {
        const logsData = await logsRes.json()
        const filteredLogs = logsData.filter((log: LogEntry) => log.villageId === villageId).slice(0, 10)
        setVillageLogs(filteredLogs)
      }
    } catch (error) {
      console.error("Failed to fetch village details:", error)
    } finally {
      setRefreshing(false)
    }
  }

  const getSensorStatus = (value: number, type: string) => {
    switch (type) {
      case "soil_moisture":
        if (value < 20) return { status: "critical", color: "text-destructive" }
        if (value < 30) return { status: "warning", color: "text-yellow-600" }
        return { status: "good", color: "text-accent" }
      case "pest_index":
        if (value > 60) return { status: "critical", color: "text-destructive" }
        if (value > 40) return { status: "warning", color: "text-yellow-600" }
        return { status: "good", color: "text-accent" }
      case "groundwater":
        if (value < 8) return { status: "critical", color: "text-destructive" }
        if (value < 10) return { status: "warning", color: "text-yellow-600" }
        return { status: "good", color: "text-accent" }
      default:
        return { status: "good", color: "text-accent" }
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

  // Generate mock historical data for charts
  const generateChartData = () => {
    if (!selectedVillage) return []

    const data = []
    for (let i = 6; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      data.push({
        date: date.toLocaleDateString(),
        soil_moisture: selectedVillage.soil_moisture_pct + (Math.random() - 0.5) * 10,
        rainfall: selectedVillage.rainfall_mm_24h + (Math.random() - 0.5) * 5,
        pest_index: selectedVillage.pest_index + (Math.random() - 0.5) * 15,
      })
    }
    return data
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <Activity className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
            <p className="text-muted-foreground">Loading villages...</p>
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
          <h1 className="text-3xl font-bold text-foreground mb-2">Village Explorer</h1>
          <p className="text-muted-foreground">Detailed monitoring and analysis of individual villages</p>
        </div>

        {/* Village Selection */}
        <div className="mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Select Village
              </CardTitle>
              <CardDescription>Choose a village to view detailed sensor data and AI actions</CardDescription>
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
                <Button
                  onClick={() => selectedVillageId && fetchVillageDetails(selectedVillageId)}
                  disabled={refreshing}
                  variant="outline"
                  size="sm"
                >
                  {refreshing ? <RefreshCw className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                  Refresh
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {selectedVillage && (
          <>
            {/* Village Info */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5" />
                    Village Information
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-muted-foreground">Name</p>
                      <p className="font-medium">{selectedVillage.name}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Location</p>
                      <p className="font-medium">
                        {selectedVillage.district}, {selectedVillage.state}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Primary Crop</p>
                      <div className="flex items-center gap-2">
                        <Sprout className="h-4 w-4 text-accent" />
                        <p className="font-medium capitalize">{selectedVillage.crop}</p>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Crop Stage</p>
                      <Badge variant="outline" className="capitalize">
                        {selectedVillage.crop_stage.replace("_", " ")}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Last Updated</p>
                      <p className="text-sm">{new Date(selectedVillage.last_updated).toLocaleString()}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Sensor Status */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Gauge className="h-5 w-5" />
                    Sensor Status
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">Soil Moisture</span>
                        <span
                          className={`text-sm font-bold ${getSensorStatus(selectedVillage.soil_moisture_pct, "soil_moisture").color}`}
                        >
                          {selectedVillage.soil_moisture_pct.toFixed(1)}%
                        </span>
                      </div>
                      <Progress value={selectedVillage.soil_moisture_pct} className="h-2" />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">Pest Index</span>
                        <span
                          className={`text-sm font-bold ${getSensorStatus(selectedVillage.pest_index, "pest_index").color}`}
                        >
                          {selectedVillage.pest_index.toFixed(0)}
                        </span>
                      </div>
                      <Progress value={selectedVillage.pest_index} className="h-2" />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">Groundwater Level</span>
                        <span
                          className={`text-sm font-bold ${getSensorStatus(selectedVillage.groundwater_level_m, "groundwater").color}`}
                        >
                          {selectedVillage.groundwater_level_m.toFixed(1)}m
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Droplets className="h-4 w-4 text-chart-2" />
                        <span className="text-sm">
                          {selectedVillage.groundwater_level_m > 10
                            ? "Good"
                            : selectedVillage.groundwater_level_m > 8
                              ? "Moderate"
                              : "Critical"}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Current Conditions */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5" />
                    Current Conditions
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Droplets className="h-4 w-4 text-chart-2" />
                        <span className="text-sm">Rainfall (24h)</span>
                      </div>
                      <span className="font-medium">{selectedVillage.rainfall_mm_24h.toFixed(1)}mm</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Zap className="h-4 w-4 text-chart-4" />
                        <span className="text-sm">Pump Usage</span>
                      </div>
                      <span className="font-medium">{selectedVillage.pump_usage_kw.toFixed(1)}kW</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Zap className="h-4 w-4" />
                        <span className="text-sm">Power Status</span>
                      </div>
                      <Badge variant={selectedVillage.power_outage_flag ? "destructive" : "default"}>
                        {selectedVillage.power_outage_flag ? "Outage" : "Normal"}
                      </Badge>
                    </div>

                    {marketData && (
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <TrendingUp className="h-4 w-4 text-accent" />
                          <span className="text-sm">Market Price</span>
                        </div>
                        <span className="font-medium">₹{marketData.current_price}/quintal</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <Card>
                <CardHeader>
                  <CardTitle>Sensor Trends (7 Days)</CardTitle>
                  <CardDescription>Historical sensor data trends</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={generateChartData()}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="soil_moisture"
                        stroke="hsl(var(--chart-2))"
                        name="Soil Moisture %"
                      />
                      <Line type="monotone" dataKey="pest_index" stroke="hsl(var(--destructive))" name="Pest Index" />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {marketData && (
                <Card>
                  <CardHeader>
                    <CardTitle>Market Prices</CardTitle>
                    <CardDescription>Current and historical pricing for {marketData.crop}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart
                        data={[
                          { period: "Current", price: marketData.current_price },
                          { period: "Weekly Avg", price: marketData.weekly_avg },
                          { period: "Monthly Avg", price: marketData.monthly_avg },
                        ]}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="period" />
                        <YAxis />
                        <Tooltip formatter={(value) => [`₹${value}`, "Price per quintal"]} />
                        <Bar dataKey="price" fill="hsl(var(--chart-1))" />
                      </BarChart>
                    </ResponsiveContainer>
                    <div className="mt-4 flex items-center gap-2">
                      <TrendingUp
                        className={`h-4 w-4 ${marketData.price_trend === "up" ? "text-accent" : "text-destructive"}`}
                      />
                      <span className="text-sm">
                        Price trend: <span className="font-medium capitalize">{marketData.price_trend}</span>
                      </span>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Recent AI Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Recent AI Actions for {selectedVillage.name}
                </CardTitle>
                <CardDescription>Latest automated actions and notifications for this village</CardDescription>
              </CardHeader>
              <CardContent>
                {villageLogs.length > 0 ? (
                  <div className="space-y-3">
                    {villageLogs.map((log) => (
                      <div key={log.id} className="flex items-start gap-3 p-3 border rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            {getActionTypeBadge(log.actionType)}
                            <span className="text-xs text-muted-foreground">
                              {new Date(log.timestamp).toLocaleString()}
                            </span>
                          </div>
                          <p className="text-sm">{log.message}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Activity className="h-8 w-8 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground">No recent AI actions for this village</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </main>
    </div>
  )
}
