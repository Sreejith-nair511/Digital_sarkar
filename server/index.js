const express = require("express")
const cors = require("cors")
const path = require("path")

const app = express()
const PORT = process.env.PORT || 3000

// Middleware
app.use(cors())
app.use(express.json())

const villages = [
  {
    id: "mandya-kirangur",
    name: "Kirangur",
    district: "Mandya",
    state: "Karnataka",
    crop: "paddy",
    rainfall_mm_24h: 15.2,
    soil_moisture_pct: 25.0,
    groundwater_level_m: 9.5,
    power_outage_flag: false,
    pump_usage_kw: 8.5,
    crop_stage: "flowering",
    pest_index: 45,
    mandi_price: 1850,
    last_updated: new Date(),
  },
  {
    id: "thanjavur-kovil",
    name: "Kovil",
    district: "Thanjavur",
    state: "Tamil Nadu",
    crop: "sugarcane",
    rainfall_mm_24h: 85.7,
    soil_moisture_pct: 55.0,
    groundwater_level_m: 15.8,
    power_outage_flag: false,
    pump_usage_kw: 12.3,
    crop_stage: "maturity",
    pest_index: 68,
    mandi_price: 330,
    last_updated: new Date(),
  },
  {
    id: "washim-manjari",
    name: "Manjari",
    district: "Washim",
    state: "Maharashtra",
    crop: "soybean",
    rainfall_mm_24h: 5.1,
    soil_moisture_pct: 12.0,
    groundwater_level_m: 10.0,
    power_outage_flag: true,
    pump_usage_kw: 20.0,
    crop_stage: "pod_filling",
    pest_index: 32,
    mandi_price: 4150,
    last_updated: new Date(),
  },
  {
    id: "hazaribagh-maize",
    name: "Hazaribagh",
    district: "Hazaribagh",
    state: "Jharkhand",
    crop: "maize",
    rainfall_mm_24h: 5.0,
    soil_moisture_pct: 18.0,
    groundwater_level_m: 8.2,
    power_outage_flag: false,
    pump_usage_kw: 6.8,
    crop_stage: "grain_filling",
    pest_index: 28,
    mandi_price: 1450,
    last_updated: new Date(),
  },
  {
    id: "barabanki-wheat",
    name: "Barabanki",
    district: "Barabanki",
    state: "Uttar Pradesh",
    crop: "wheat",
    rainfall_mm_24h: 12.3,
    soil_moisture_pct: 28.0,
    groundwater_level_m: 7.0,
    power_outage_flag: false,
    pump_usage_kw: 9.2,
    crop_stage: "tillering",
    pest_index: 22,
    mandi_price: 2000,
    last_updated: new Date(),
  },
]

const logs = []
let sseClients = []

// Helper function to add log entry
function addLog(villageId, actionType, message) {
  const logEntry = {
    id: Date.now() + Math.random(),
    timestamp: new Date(),
    villageId,
    actionType,
    message,
  }

  logs.unshift(logEntry)
  if (logs.length > 100) logs.pop()

  sseClients = sseClients.filter((client) => {
    try {
      client.write(`data: ${JSON.stringify(logEntry)}\n\n`)
      return true
    } catch (error) {
      console.log("Removed disconnected SSE client")
      return false
    }
  })

  return logEntry
}

// API Routes
app.get("/api/v1/villages", (req, res) => {
  res.json(
    villages.map((v) => ({
      id: v.id,
      name: v.name,
      district: v.district,
      state: v.state,
      crop: v.crop,
    })),
  )
})

app.get("/api/v1/village/:id/state", (req, res) => {
  const village = villages.find((v) => v.id === req.params.id)
  if (!village) {
    return res.status(404).json({ error: "Village not found" })
  }
  res.json(village)
})

app.get("/api/v1/village/:id/market", (req, res) => {
  const village = villages.find((v) => v.id === req.params.id)
  if (!village) {
    return res.status(404).json({ error: "Village not found" })
  }

  // Generate market data with some variation
  const basePrice = village.mandi_price
  const marketData = {
    villageId: village.id,
    crop: village.crop,
    current_price: basePrice,
    price_trend: Math.random() > 0.5 ? "up" : "down",
    weekly_avg: basePrice * (0.95 + Math.random() * 0.1),
    monthly_avg: basePrice * (0.9 + Math.random() * 0.2),
    last_updated: new Date(),
  }

  res.json(marketData)
})

app.get("/api/v1/logs", (req, res) => {
  res.json(logs.slice(0, 50)) // Return last 50 logs
})

app.get("/api/v1/logs/stream", (req, res) => {
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Cache-Control",
  })

  sseClients.push(res)
  console.log(`SSE client connected. Total clients: ${sseClients.length}`)

  // Send initial connection message
  try {
    res.write(`data: ${JSON.stringify({ type: "connected", message: "Connected to log stream" })}\n\n`)
  } catch (error) {
    console.error("Error sending initial SSE message:", error)
  }

  // Remove client on disconnect
  req.on("close", () => {
    sseClients = sseClients.filter((client) => client !== res)
    console.log(`SSE client disconnected. Total clients: ${sseClients.length}`)
  })

  req.on("error", (error) => {
    console.error("SSE connection error:", error)
    sseClients = sseClients.filter((client) => client !== res)
  })
})

app.post("/api/v1/sim/trigger", (req, res) => {
  const { scenario, villageId } = req.body

  const village = villages.find((v) => v.id === villageId)
  if (!village) {
    return res.status(404).json({ error: "Village not found" })
  }

  switch (scenario) {
    case "drought":
      village.soil_moisture_pct = 12
      village.groundwater_level_m = 8.0
      village.rainfall_mm_24h = 0
      addLog(villageId, "Auto-Action", `🚨 DROUGHT ALERT: Scheduling irrigation during off-peak hours (2-6 AM)`)
      addLog(villageId, "Notification", `📢 Bulk voice alert sent to 150 farmers in ${village.name}`)
      break

    case "pest":
      village.pest_index = 75
      addLog(villageId, "Auto-Action", `🐛 PEST OUTBREAK: High pest index detected in ${village.crop} crops`)
      addLog(villageId, "Escalation", `📞 Escalating to Agricultural Officer - immediate intervention required`)
      break

    case "power":
      village.power_outage_flag = true
      village.pump_usage_kw = 25
      addLog(villageId, "Auto-Action", `⚡ POWER OUTAGE: Deferring pump usage to restore power stability`)
      addLog(villageId, "Notification", `📱 SMS sent to farmers: Avoid high-power equipment until 8 PM`)
      break

    case "market":
      village.mandi_price = village.mandi_price * 0.6
      addLog(villageId, "Auto-Action", `📉 MARKET CRASH: ${village.crop} prices dropped 40%`)
      addLog(villageId, "Notification", `🤝 Suggesting farmer aggregation for bulk selling next week`)
      break

    case "flood":
      village.rainfall_mm_24h = 120
      village.soil_moisture_pct = 85
      addLog(villageId, "Auto-Action", `🌊 FLOOD ALERT: Heavy rainfall detected (120mm in 24h)`)
      addLog(villageId, "Escalation", `🚨 EVACUATION WARNING: Moving livestock and equipment to higher ground`)
      addLog(villageId, "Notification", `📢 Emergency broadcast: Avoid low-lying areas in ${village.name}`)
      break

    default:
      return res.status(400).json({ error: "Invalid scenario" })
  }

  village.last_updated = new Date()
  res.json({ success: true, message: `${scenario} scenario triggered for ${village.name}` })
})

// Data simulation - update values every 10 seconds
setInterval(() => {
  villages.forEach((village) => {
    // Randomly adjust values within realistic ranges
    if (!village.power_outage_flag) {
      village.rainfall_mm_24h = Math.max(0, village.rainfall_mm_24h + (Math.random() - 0.5) * 5)
      village.soil_moisture_pct = Math.max(10, Math.min(80, village.soil_moisture_pct + (Math.random() - 0.5) * 3))
      village.groundwater_level_m = Math.max(5, Math.min(20, village.groundwater_level_m + (Math.random() - 0.5) * 0.5))
      village.pump_usage_kw = Math.max(2, Math.min(15, village.pump_usage_kw + (Math.random() - 0.5) * 2))
      village.pest_index = Math.max(0, Math.min(100, village.pest_index + (Math.random() - 0.5) * 5))
      village.mandi_price = Math.max(1000, village.mandi_price + (Math.random() - 0.5) * 100)
    }

    // Apply AI agent rules
    if (village.soil_moisture_pct < 20 && village.groundwater_level_m < 9) {
      if (Math.random() < 0.1) {
        // 10% chance per cycle
        addLog(village.id, "Auto-Action", `💧 Low soil moisture detected. Scheduling irrigation for ${village.name}`)
      }
    }

    if (village.pest_index > 60) {
      if (Math.random() < 0.05) {
        // 5% chance per cycle
        addLog(village.id, "Auto-Action", `🐛 High pest activity in ${village.name}. Recommending organic pesticide`)
      }
    }

    village.last_updated = new Date()
  })
}, 10000) // Every 10 seconds

app.listen(PORT, () => {
  console.log(`🌾 Digital Sarpanch API Server running on port ${PORT}`)
  addLog("system", "System", "🚀 Digital Sarpanch AI Agent System initialized")
})
