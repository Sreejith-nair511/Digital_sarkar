import i18n from "i18next"
import { initReactI18next } from "react-i18next"

const resources = {
  en: {
    translation: {
      // Navigation
      dashboard: "Dashboard",
      villageExplorer: "Village Explorer",
      scenarios: "Scenarios",
      logs: "Logs",
      about: "About",

      // Dashboard
      soilMoisture: "Soil Moisture",
      pestRisk: "Pest Risk",
      powerOutages: "Power Outages",
      marketTrends: "Market Trends",
      activeAlerts: "Active Alerts",
      cropDistribution: "Crop Distribution",

      // Village Explorer
      selectVillage: "Select Village",
      liveData: "Live Sensor Data",
      marketPrices: "Market Prices",
      recentActions: "Recent AI Actions",
      rainfall: "Rainfall",
      groundwater: "Groundwater",
      pumpUsage: "Pump Usage",
      cropStage: "Crop Stage",

      // Scenarios
      triggerScenario: "Trigger Scenario",
      droughtStress: "Drought Stress",
      pestOutbreak: "Pest Outbreak",
      powerOutage: "Power Outage",
      marketCrash: "Market Crash",
      floodAlert: "Flood Alert",

      // Alerts
      soilMoistureLow: "Soil Moisture Low!",
      pestAlert: "Pest Alert!",
      powerOutageAlert: "Power Outage!",
      marketCrashAlert: "Market Crash!",
      floodWarning: "Flood Warning!",

      // Actions
      scheduleIrrigation: "Schedule Irrigation",
      pestControl: "Pest Control Required",
      deferPumpUsage: "Defer Pump Usage",
      suggestAggregation: "Suggest Aggregation",
      evacuationWarning: "Evacuation Warning",
    },
  },
  hi: {
    translation: {
      // Navigation
      dashboard: "डैशबोर्ड",
      villageExplorer: "गांव एक्सप्लोरर",
      scenarios: "परिदृश्य",
      logs: "लॉग्स",
      about: "के बारे में",

      // Dashboard
      soilMoisture: "मिट्टी की नमी",
      pestRisk: "कीट जोखिम",
      powerOutages: "बिजली कटौती",
      marketTrends: "बाजार रुझान",
      activeAlerts: "सक्रिय अलर्ट",
      cropDistribution: "फसल वितरण",

      // Alerts
      soilMoistureLow: "मिट्टी की नमी कम!",
      pestAlert: "कीट अलर्ट!",
      powerOutageAlert: "बिजली कटौती!",
      marketCrashAlert: "बाजार क्रैश!",
      floodWarning: "बाढ़ चेतावनी!",

      // Actions
      scheduleIrrigation: "सिंचाई निर्धारित करें",
      pestControl: "कीट नियंत्रण आवश्यक",
      deferPumpUsage: "पंप उपयोग स्थगित करें",
      suggestAggregation: "एकत्रीकरण सुझाएं",
      evacuationWarning: "निकासी चेतावनी",
    },
  },
  kn: {
    translation: {
      // Navigation
      dashboard: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
      villageExplorer: "ಗ್ರಾಮ ಎಕ್ಸ್‌ಪ್ಲೋರರ್",
      scenarios: "ಸನ್ನಿವೇಶಗಳು",
      logs: "ಲಾಗ್‌ಗಳು",
      about: "ಬಗ್ಗೆ",

      // Alerts
      soilMoistureLow: "ಮಣ್ಣಿನ ತೇವಾಂಶ ಕಡಿಮೆ!",
      pestAlert: "ಕೀಟ ಎಚ್ಚರಿಕೆ!",
      powerOutageAlert: "ವಿದ್ಯುತ್ ಕಡಿತ!",
      marketCrashAlert: "ಮಾರುಕಟ್ಟೆ ಕುಸಿತ!",
      floodWarning: "ಪ್ರವಾಹ ಎಚ್ಚರಿಕೆ!",
    },
  },
  ta: {
    translation: {
      // Navigation
      dashboard: "டாஷ்போர்டு",
      villageExplorer: "கிராம எக்ஸ்ப்ளோரர்",
      scenarios: "காட்சிகள்",
      logs: "பதிவுகள்",
      about: "பற்றி",

      // Alerts
      soilMoistureLow: "மண் ஈரப்பதம் குறைவு!",
      pestAlert: "பூச்சி எச்சரிக்கை!",
      powerOutageAlert: "மின்சாரம் துண்டிப்பு!",
      marketCrashAlert: "சந்தை வீழ்ச்சி!",
      floodWarning: "வெள்ள எச்சரிக்கை!",
    },
  },
  mr: {
    translation: {
      // Navigation
      dashboard: "डॅशबोर्ड",
      villageExplorer: "गाव एक्सप्लोरर",
      scenarios: "परिस्थिती",
      logs: "लॉग्स",
      about: "बद्दल",

      // Alerts
      soilMoistureLow: "मातीची ओलावा कमी!",
      pestAlert: "कीड इशारा!",
      powerOutageAlert: "वीज खंडित!",
      marketCrashAlert: "बाजार कोसळला!",
      floodWarning: "पूर चेतावणी!",
    },
  },
}

i18n.use(initReactI18next).init({
  resources,
  lng: "en",
  fallbackLng: "en",
  interpolation: {
    escapeValue: false,
  },
})

export default i18n
