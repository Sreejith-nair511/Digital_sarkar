"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Navigation } from "@/components/navigation"
import { Activity, Search, Filter, Download, Pause, Play, RefreshCw } from "lucide-react"

interface LogEntry {
  id: number
  timestamp: string
  villageId: string
  actionType: string
  message: string
}

export default function LogsPage() {
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [filteredLogs, setFilteredLogs] = useState<LogEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [isLiveMode, setIsLiveMode] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedVillage, setSelectedVillage] = useState<string>("all")
  const [selectedActionType, setSelectedActionType] = useState<string>("all")
  const [villages, setVillages] = useState<string[]>([])
  const [actionTypes, setActionTypes] = useState<string[]>([])
  const eventSourceRef = useRef<EventSource | null>(null)
  const logsEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetchInitialLogs()
    fetchVillages()

    if (isLiveMode) {
      setupLiveUpdates()
    }

    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close()
      }
    }
  }, [isLiveMode])

  useEffect(() => {
    applyFilters()
  }, [logs, searchTerm, selectedVillage, selectedActionType])

  useEffect(() => {
    if (isLiveMode && filteredLogs.length > 0) {
      scrollToBottom()
    }
  }, [filteredLogs, isLiveMode])

  const fetchInitialLogs = async () => {
    try {
      const response = await fetch("http://localhost:3000/api/v1/logs")
      if (response.ok) {
        const data = await response.json()
        setLogs(data)

        // Extract unique action types
        const types = [...new Set(data.map((log: LogEntry) => log.actionType))]
        setActionTypes(types)
      }
    } catch (error) {
      console.error("Failed to fetch logs:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchVillages = async () => {
    try {
      const response = await fetch("http://localhost:3000/api/v1/villages")
      if (response.ok) {
        const data = await response.json()
        const villageIds = data.map((village: any) => village.id)
        setVillages(villageIds)
      }
    } catch (error) {
      console.error("Failed to fetch villages:", error)
    }
  }

  const setupLiveUpdates = () => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close()
    }

    try {
      const eventSource = new EventSource("http://localhost:3000/api/v1/logs/stream")
      eventSourceRef.current = eventSource

      eventSource.onmessage = (event) => {
        try {
          const logEntry = JSON.parse(event.data)
          if (logEntry.type !== "connected") {
            setLogs((prev) => [logEntry, ...prev])

            setActionTypes((prev) => {
              if (!prev.includes(logEntry.actionType)) {
                return [...prev, logEntry.actionType]
              }
              return prev
            })
          }
        } catch (error) {
          console.error("Error parsing SSE data:", error)
        }
      }

      eventSource.onerror = (error) => {
        console.error("SSE connection error:", error)
        setTimeout(() => {
          if (isLiveMode) {
            console.log("Attempting to reconnect SSE...")
            setupLiveUpdates()
          }
        }, 5000)
      }

      eventSource.onopen = () => {
        console.log("SSE connection established")
      }
    } catch (error) {
      console.error("Failed to establish SSE connection:", error)
    }
  }

  const applyFilters = () => {
    let filtered = logs

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (log) =>
          log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
          log.villageId.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    // Village filter
    if (selectedVillage !== "all") {
      filtered = filtered.filter((log) => log.villageId === selectedVillage)
    }

    // Action type filter
    if (selectedActionType !== "all") {
      filtered = filtered.filter((log) => log.actionType === selectedActionType)
    }

    setFilteredLogs(filtered)
  }

  const toggleLiveMode = () => {
    setIsLiveMode(!isLiveMode)
  }

  const refreshLogs = async () => {
    setLoading(true)
    await fetchInitialLogs()
  }

  const exportLogs = () => {
    const csvContent = [
      ["Timestamp", "Village ID", "Action Type", "Message"],
      ...filteredLogs.map((log) => [
        new Date(log.timestamp).toISOString(),
        log.villageId,
        log.actionType,
        log.message.replace(/,/g, ";"), // Replace commas to avoid CSV issues
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `digital-sarpanch-logs-${new Date().toISOString().split("T")[0]}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
  }

  const scrollToBottom = () => {
    logsEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  const getActionTypeBadge = (actionType: string) => {
    switch (actionType) {
      case "Auto-Action":
        return <Badge className="bg-accent text-accent-foreground">Auto-Action</Badge>
      case "Notification":
        return <Badge variant="secondary">Notification</Badge>
      case "Escalation":
        return <Badge variant="destructive">Escalation</Badge>
      case "System":
        return <Badge variant="outline">System</Badge>
      default:
        return <Badge variant="outline">{actionType}</Badge>
    }
  }

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp)
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString(),
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <Activity className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
            <p className="text-muted-foreground">Loading logs...</p>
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
          <h1 className="text-3xl font-bold text-foreground mb-2">Real-time Logs</h1>
          <p className="text-muted-foreground">Monitor all AI agent actions and system events in real-time</p>
        </div>

        {/* Controls */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Filters & Controls
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={isLiveMode ? "default" : "secondary"} className="flex items-center gap-1">
                  {isLiveMode ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
                  {isLiveMode ? "Live" : "Paused"}
                </Badge>
                <span className="text-sm text-muted-foreground">
                  {filteredLogs.length} of {logs.length} logs
                </span>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search logs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Village Filter */}
              <Select value={selectedVillage} onValueChange={setSelectedVillage}>
                <SelectTrigger>
                  <SelectValue placeholder="All Villages" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Villages</SelectItem>
                  {villages.map((village) => (
                    <SelectItem key={village} value={village}>
                      {village}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Action Type Filter */}
              <Select value={selectedActionType} onValueChange={setSelectedActionType}>
                <SelectTrigger>
                  <SelectValue placeholder="All Actions" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Actions</SelectItem>
                  {actionTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Live Mode Toggle */}
              <Button onClick={toggleLiveMode} variant="outline" className="flex items-center gap-2 bg-transparent">
                {isLiveMode ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {isLiveMode ? "Pause" : "Resume"}
              </Button>

              {/* Actions */}
              <div className="flex gap-2">
                <Button onClick={refreshLogs} variant="outline" size="sm">
                  <RefreshCw className="h-4 w-4" />
                </Button>
                <Button onClick={exportLogs} variant="outline" size="sm">
                  <Download className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Logs Display */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Activity Stream
            </CardTitle>
            <CardDescription>
              {isLiveMode ? "Live stream of AI agent actions" : "Paused - click Resume to continue live updates"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-[600px] overflow-y-auto">
              {filteredLogs.length > 0 ? (
                <>
                  {filteredLogs.map((log, index) => {
                    const { date, time } = formatTimestamp(log.timestamp)
                    const isNew = index < 3 && isLiveMode // Highlight recent entries

                    return (
                      <div
                        key={log.id}
                        className={`flex items-start gap-3 p-4 border rounded-lg transition-colors ${
                          isNew ? "bg-accent/10 border-accent/30" : ""
                        }`}
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            {getActionTypeBadge(log.actionType)}
                            <Badge variant="outline" className="text-xs">
                              {log.villageId}
                            </Badge>
                            <div className="text-xs text-muted-foreground ml-auto">
                              <div>{date}</div>
                              <div>{time}</div>
                            </div>
                          </div>
                          <p className="text-sm leading-relaxed">{log.message}</p>
                        </div>
                      </div>
                    )
                  })}
                  <div ref={logsEndRef} />
                </>
              ) : (
                <div className="text-center py-12">
                  <Activity className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-medium mb-2">No logs found</h3>
                  <p className="text-muted-foreground">
                    {searchTerm || selectedVillage !== "all" || selectedActionType !== "all"
                      ? "Try adjusting your filters to see more results"
                      : "Logs will appear here as the AI agent takes actions"}
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
          <Card>
            <CardContent className="p-4">
              <div className="text-2xl font-bold">{logs.length}</div>
              <p className="text-xs text-muted-foreground">Total Logs</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-2xl font-bold">{logs.filter((log) => log.actionType === "Auto-Action").length}</div>
              <p className="text-xs text-muted-foreground">Auto Actions</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-2xl font-bold">{logs.filter((log) => log.actionType === "Escalation").length}</div>
              <p className="text-xs text-muted-foreground">Escalations</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-2xl font-bold">{villages.length}</div>
              <p className="text-xs text-muted-foreground">Active Villages</p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
