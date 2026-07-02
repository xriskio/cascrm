"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { CheckCircle, Loader2, Key, ExternalLink, Database } from "lucide-react"

export default function QQCatalystOAuthPage() {
  const [loggedIn, setLoggedIn] = useState(false)
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<any>(null)

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search)
    const success = urlParams.get("success")
    const error = urlParams.get("error")

    if (success === "oauth_completed") {
      setLoggedIn(true)
      fetchApiDataFromServer()
    } else if (error) {
      console.error("OAuth error:", error)
    }
  }, [])

  const fetchApiDataFromServer = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/qqcatalyst/test")
      const result = await response.json()
      setData(result)
    } catch (error) {
      console.error("Error fetching API data:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleOAuthLogin = () => {
    window.location.href = "/api/auth/qqcatalyst"
  }

  const handleDirectAuth = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/auth/qqcatalyst/token", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      })
      const result = await response.json()

      if (result.success) {
        setLoggedIn(true)
        fetchApiDataFromServer()
      } else {
        console.error("Direct auth failed:", result.error)
      }
    } catch (error) {
      console.error("Direct auth error:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container mx-auto py-10">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">QQCatalyst OAuth Integration</h1>
          <p className="text-muted-foreground mt-2">Connect with QQCatalyst using OAuth2 authentication</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto">
        {!loggedIn ? (
          <div className="text-center space-y-6">
            <div className="flex justify-center mb-4">
              <div className="w-32 h-32 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <Database className="h-16 w-16 text-white" />
              </div>
            </div>

            <h2 className="text-2xl font-semibold">Sign in with QQ OAuth2</h2>

            <div className="grid gap-4 max-w-md mx-auto">
              <Button size="lg" onClick={handleOAuthLogin} disabled={loading} className="w-full">
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Connecting...
                  </>
                ) : (
                  <>
                    <ExternalLink className="mr-2 h-4 w-4" />
                    Sign in with OAuth
                  </>
                )}
              </Button>

              <Button variant="outline" size="lg" onClick={handleDirectAuth} disabled={loading} className="w-full">
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Authenticating...
                  </>
                ) : (
                  <>
                    <Key className="mr-2 h-4 w-4" />
                    Direct Authentication
                  </>
                )}
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertTitle>Welcome!</AlertTitle>
              <AlertDescription>
                Successfully authenticated with QQCatalyst. You can now access the API.
              </AlertDescription>
            </Alert>

            <div className="grid gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Database className="h-5 w-5" />
                    Sample API Call Data
                    {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {data ? (
                    <pre className="text-xs bg-muted p-4 rounded overflow-auto max-h-96">
                      {JSON.stringify(data, null, 2)}
                    </pre>
                  ) : (
                    <p className="text-muted-foreground">Loading API data...</p>
                  )}
                </CardContent>
              </Card>

              <div className="flex gap-4">
                <Button asChild>
                  <a href="/admin/qqcatalyst/import">Import Data</a>
                </Button>
                <Button variant="outline" asChild>
                  <a href="/admin/qqcatalyst/dashboard">View Dashboard</a>
                </Button>
                <Button variant="outline" onClick={() => window.location.reload()}>
                  Refresh
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
