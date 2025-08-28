"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Navigation } from "@/components/navigation"
import { Sprout, Users, Zap, Target, Award, Code } from "lucide-react"

export default function AboutPage() {
  const features = [
    {
      icon: Sprout,
      title: "AI-Powered Agriculture",
      description: "Intelligent monitoring and automated responses for rural farming communities",
    },
    {
      icon: Users,
      title: "Rural Empowerment",
      description: "Bridging the technology gap to empower farmers with data-driven insights",
    },
    {
      icon: Zap,
      title: "Real-time Monitoring",
      description: "Continuous sensor data analysis with instant alerts and recommendations",
    },
    {
      icon: Target,
      title: "Precision Agriculture",
      description: "Targeted interventions based on specific village conditions and crop requirements",
    },
  ]

  const techStack = [
    "React + Next.js",
    "Node.js + Express",
    "Server-Sent Events",
    "Tailwind CSS",
    "Recharts",
    "TypeScript",
  ]

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Sprout className="h-12 w-12 text-primary" />
            <h1 className="text-4xl font-bold text-foreground">Digital Sarpanch</h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            An AI-powered system for rural empowerment and agricultural management, bringing modern technology to
            farming communities across India.
          </p>
        </div>

        {/* Mission */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-center">Our Mission</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-center text-muted-foreground leading-relaxed">
              Digital Sarpanch aims to revolutionize rural agriculture by providing intelligent, automated solutions
              that help farmers make informed decisions, optimize resource usage, and respond quickly to agricultural
              challenges. By leveraging AI and real-time data, we empower rural communities with the tools they need to
              thrive in modern agriculture.
            </p>
          </CardContent>
        </Card>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {features.map((feature, index) => {
            const Icon = feature.icon
            return (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    {feature.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* How It Works */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5" />
              How It Works
            </CardTitle>
            <CardDescription>The Digital Sarpanch system operates through intelligent automation</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-primary font-bold">1</span>
                </div>
                <h4 className="font-medium mb-2">Data Collection</h4>
                <p className="text-sm text-muted-foreground">
                  Continuous monitoring of soil moisture, weather, pest levels, and market prices
                </p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-primary font-bold">2</span>
                </div>
                <h4 className="font-medium mb-2">AI Analysis</h4>
                <p className="text-sm text-muted-foreground">
                  Intelligent algorithms analyze data patterns and identify potential issues
                </p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-primary font-bold">3</span>
                </div>
                <h4 className="font-medium mb-2">Automated Response</h4>
                <p className="text-sm text-muted-foreground">
                  Immediate actions, notifications, and recommendations sent to farmers
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Technology Stack */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Code className="h-5 w-5" />
              Technology Stack
            </CardTitle>
            <CardDescription>Built with modern, scalable technologies</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {techStack.map((tech, index) => (
                <Badge key={index} variant="secondary">
                  {tech}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Demo Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5" />
              Demo Project
            </CardTitle>
            <CardDescription>Hackathon demonstration of AI-powered rural empowerment</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-muted-foreground">
                This is a demonstration project showcasing how AI can be leveraged to support rural farming communities.
                The system simulates real-world agricultural scenarios and demonstrates automated responses to various
                challenges farmers face.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <h4 className="font-medium mb-2">Monitored Villages</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Kirangur, Mandya (Paddy)</li>
                    <li>• Kovil, Thanjavur (Sugarcane)</li>
                    <li>• Manjari, Washim (Soybean)</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Key Features</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Real-time sensor monitoring</li>
                    <li>• Automated irrigation scheduling</li>
                    <li>• Pest outbreak detection</li>
                    <li>• Market price tracking</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium mb-2">AI Capabilities</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Predictive analytics</li>
                    <li>• Automated alerts</li>
                    <li>• Resource optimization</li>
                    <li>• Emergency response</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
