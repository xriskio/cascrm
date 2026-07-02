"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  User,
  Building,
  Mail,
  Phone,
  MapPin,
  Calendar,
  FileText,
  Tag,
  AlertCircle,
  CheckCircle,
  Star,
  ChevronDown,
  ChevronRight,
  Code,
  DollarSign,
  Briefcase,
  Truck,
  Shield,
  Home,
  Globe,
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"

interface Lead {
  id: string
  lead_id: string
  contact_name: string
  name?: string
  company_name: string
  email: string
  phone: string
  address?: string
  city?: string
  state?: string
  zip?: string
  source: string
  status: string
  priority: string
  lead_type: string
  product_interest?: string
  notes?: string
  date_entered: string
  created_at: string
  updated_at?: string
  spam_score?: number
  ip_address?: string
  referral?: string
  preferred_contact?: string
  assigned_to?: string
  value?: number
  expected_close?: string
  form_data?: Record<string, any>
  raw_data?: Record<string, any>
  additional_info?: Record<string, any>
  captured_form_fields?: Record<string, any>
}

interface LeadDetailsModalProps {
  isOpen: boolean
  onClose: () => void
  leadId: string | null
}

export function LeadDetailsModal({ isOpen, onClose, leadId }: LeadDetailsModalProps) {
  const [lead, setLead] = useState<Lead | null>(null)
  const [loading, setLoading] = useState(false)
  const [showRawJson, setShowRawJson] = useState(false)

  useEffect(() => {
    if (isOpen && leadId) {
      fetchLeadDetails()
      setShowRawJson(false)
    }
  }, [isOpen, leadId])

  const fetchLeadDetails = async () => {
    setLoading(true)
    try {
      const supabase = createClient()
      const { data, error } = await supabase
        .from("leads")
        .select("*")
        .eq("id", leadId)
        .single()

      if (error) throw error
      if (data) {
        setLead(data as Lead)
      } else {
        setLead(null)
      }
    } catch (error) {
      console.error("Error fetching lead details:", error)
      setLead(null)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "new":
        return "bg-blue-100 text-blue-800"
      case "contacted":
        return "bg-yellow-100 text-yellow-800"
      case "qualified":
        return "bg-green-100 text-green-800"
      case "converted":
        return "bg-purple-100 text-purple-800"
      case "lost":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "bg-red-100 text-red-800"
      case "high":
        return "bg-orange-100 text-orange-800"
      case "medium":
        return "bg-yellow-100 text-yellow-800"
      case "low":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getLeadTypeIcon = (type: string) => {
    switch (type?.toLowerCase()) {
      case "commercial auto":
      case "transportation":
        return <Truck className="w-6 h-6 text-blue-500" />
      case "general liability":
        return <Shield className="w-6 h-6 text-green-500" />
      case "workers comp":
        return <Briefcase className="w-6 h-6 text-orange-500" />
      case "property":
      case "homeowners":
        return <Home className="w-6 h-6 text-purple-500" />
      case "cyber liability":
        return <Globe className="w-6 h-6 text-cyan-500" />
      default:
        return <FileText className="w-6 h-6 text-gray-500" />
    }
  }

  // Helper: get all form data from various sources
  const getFormData = (lead: Lead): Record<string, any> => {
    const sources = [
      lead.form_data,
      lead.raw_data,
      lead.additional_info,
      lead.captured_form_fields,
    ]
    const merged: Record<string, any> = {}
    for (const source of sources) {
      if (source && typeof source === "object") {
        Object.assign(merged, source)
      }
    }
    return merged
  }

  // Helper: format field name from camelCase/snake_case to Title Case
  const formatFieldName = (key: string): string => {
    return key
      .replace(/([A-Z])/g, " $1")
      .replace(/_/g, " ")
      .replace(/^./, (str) => str.toUpperCase())
      .trim()
  }

  // Helper: format value for display
  const formatValue = (value: any): string => {
    if (value === null || value === undefined || value === "") return "Not Provided"
    if (typeof value === "boolean") return value ? "Yes" : "No"
    if (typeof value === "number") {
      // Check if it looks like currency
      if (value > 100) return `$${value.toLocaleString()}`
      return value.toString()
    }
    if (typeof value === "string") {
      // Check if numeric string looks like currency
      const num = Number.parseFloat(value)
      if (!Number.isNaN(num) && num > 100 && !value.includes("/")) {
        return `$${num.toLocaleString()}`
      }
      return value
    }
    return String(value)
  }

  // Helper: group form fields by category
  const getCategorizedFields = (formData: Record<string, any>) => {
    const categories: Record<string, [string, any][]> = {
      "Business Info": [],
      "Operations": [],
      "Coverage & Limits": [],
      "Financial": [],
      "History & Losses": [],
      "Vehicle Info": [],
      "Property Details": [],
      "Other": [],
    }

    const businessKeywords = ["company", "business", "dba", "entity", "federal", "ein", "years", "license"]
    const operationsKeywords = ["operation", "operations", "description", "activity", "work", "service", "industry"]
    const coverageKeywords = ["limit", "coverage", "deductible", "liability", "umbrella", "policy"]
    const financialKeywords = ["revenue", "payroll", "premium", "cost", "budget", "sales", "income", "expense"]
    const historyKeywords = ["loss", "claim", "accident", "incident", "violation", "ticket", "history", "prior", "experience"]
    const vehicleKeywords = ["vehicle", "fleet", "truck", "auto", "vin", "driver", "mileage", "garage", "dot"]
    const propertyKeywords = ["property", "building", "square", "footage", "construction", " occupancy", "alarm", "sprinkler"]

    for (const [key, value] of Object.entries(formData)) {
      const lowerKey = key.toLowerCase()
      if (businessKeywords.some(k => lowerKey.includes(k))) {
        categories["Business Info"].push([key, value])
      } else if (operationsKeywords.some(k => lowerKey.includes(k))) {
        categories["Operations"].push([key, value])
      } else if (coverageKeywords.some(k => lowerKey.includes(k))) {
        categories["Coverage & Limits"].push([key, value])
      } else if (financialKeywords.some(k => lowerKey.includes(k))) {
        categories["Financial"].push([key, value])
      } else if (historyKeywords.some(k => lowerKey.includes(k))) {
        categories["History & Losses"].push([key, value])
      } else if (vehicleKeywords.some(k => lowerKey.includes(k))) {
        categories["Vehicle Info"].push([key, value])
      } else if (propertyKeywords.some(k => lowerKey.includes(k))) {
        categories["Property Details"].push([key, value])
      } else {
        categories["Other"].push([key, value])
      }
    }

    return categories
  }

  if (!isOpen) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <User className="w-6 h-6" />
            Lead Details
            {lead && (
              <Badge variant="outline" className="font-mono">
                {lead.lead_id}
              </Badge>
            )}
          </DialogTitle>
          <DialogDescription>Complete information and activity history for this lead</DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : lead ? (
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="contact">Contact Info</TabsTrigger>
              <TabsTrigger value="details">Lead Details</TabsTrigger>
              <TabsTrigger value="activity">Activity</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-4">
              {/* Header Info */}
              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-3">
                        <span className="text-2xl">{getLeadTypeIcon(lead.lead_type)}</span>
                        {lead.contact_name}
                      </CardTitle>
                      <CardDescription className="flex items-center gap-2 mt-1">
                        <Building className="w-4 h-4" />
                        {lead.company_name}
                      </CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <Badge className={getStatusColor(lead.status)}>{lead.status}</Badge>
                      <Badge className={getPriorityColor(lead.priority)}>{lead.priority}</Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="flex items-center gap-2">
                      <Tag className="w-4 h-4 text-gray-500" />
                      <div>
                        <div className="text-sm font-medium">Lead Type</div>
                        <div className="text-sm text-gray-600">{lead.lead_type}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gray-500" />
                      <div>
                        <div className="text-sm font-medium">Date Entered</div>
                        <div className="text-sm text-gray-600">{new Date(lead.date_entered).toLocaleDateString()}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-gray-500" />
                      <div>
                        <div className="text-sm font-medium">Source</div>
                        <div className="text-sm text-gray-600">{lead.source}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Star className="w-4 h-4 text-gray-500" />
                      <div>
                        <div className="text-sm font-medium">Spam Score</div>
                        <div className="text-sm text-gray-600">{lead.spam_score}%</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" className="bg-green-600 hover:bg-green-700">
                      <Phone className="w-4 h-4 mr-2" />
                      Call Lead
                    </Button>
                    <Button size="sm" variant="outline">
                      <Mail className="w-4 h-4 mr-2" />
                      Send Email
                    </Button>
                    <Button size="sm" variant="outline">
                      <FileText className="w-4 h-4 mr-2" />
                      Generate Quote
                    </Button>
                    <Button size="sm" variant="outline">
                      <Calendar className="w-4 h-4 mr-2" />
                      Schedule Follow-up
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Notes */}
              {lead.notes && (
                <Card>
                  <CardHeader>
                    <CardTitle>Notes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700">{lead.notes}</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="contact" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Contact Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <Mail className="w-5 h-5 text-blue-600" />
                        <div>
                          <div className="font-medium">Email</div>
                          <div className="text-gray-600">{lead.email}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Phone className="w-5 h-5 text-green-600" />
                        <div>
                          <div className="font-medium">Phone</div>
                          <div className="text-gray-600">{lead.phone}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <MapPin className="w-5 h-5 text-red-600" />
                        <div>
                          <div className="font-medium">Address</div>
                          <div className="text-gray-600">
                            {lead.address}
                            <br />
                            {lead.city}, {lead.state} {lead.zip}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <div className="font-medium mb-2">Preferred Contact Method</div>
                        <Badge variant="outline">{lead.preferred_contact}</Badge>
                      </div>
                      <div>
                        <div className="font-medium mb-2">Referral Source</div>
                        <div className="text-gray-600">{lead.referral}</div>
                      </div>
                      <div>
                        <div className="font-medium mb-2">IP Address</div>
                        <div className="text-gray-600 font-mono">{lead.ip_address}</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="details" className="space-y-4">
              {/* Human-readable Form Data */}
              {(() => {
                const formData = getFormData(lead)
                const categories = getCategorizedFields(formData)
                const hasFormData = Object.keys(formData).length > 0

                return (
                  <>
                    {hasFormData ? (
                      Object.entries(categories).map(([category, fields]) => {
                        if (fields.length === 0) return null
                        return (
                          <Card key={category}>
                            <CardHeader>
                              <CardTitle className="text-base">{category}</CardTitle>
                            </CardHeader>
                            <CardContent>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {fields.map(([key, value]) => (
                                  <div key={key} className="space-y-1">
                                    <div className="text-sm font-medium text-gray-700">{formatFieldName(key)}</div>
                                    <div className="text-sm text-gray-900">{formatValue(value)}</div>
                                  </div>
                                ))}
                              </div>
                            </CardContent>
                          </Card>
                        )
                      })
                    ) : (
                      <Card>
                        <CardHeader>
                          <CardTitle>Lead Details</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="text-center text-gray-500 py-4">
                            No detailed form data available for this lead.
                          </div>
                        </CardContent>
                      </Card>
                    )}
                  </>
                )
              })()}

              {/* Collapsible Developer JSON Section */}
              <Card className="border-dashed border-gray-300">
                <CardHeader
                  className="cursor-pointer hover:bg-gray-50 transition-colors"
                  onClick={() => setShowRawJson(!showRawJson)}
                >
                  <CardTitle className="flex items-center gap-2 text-sm text-gray-600">
                    <Code className="w-4 h-4" />
                    {showRawJson ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    Developer: View Raw JSON
                  </CardTitle>
                </CardHeader>
                {showRawJson && (
                  <CardContent>
                    <pre className="bg-gray-100 p-4 rounded-lg text-xs font-mono overflow-x-auto max-h-96 overflow-y-auto">
                      {JSON.stringify(lead, null, 2)}
                    </pre>
                  </CardContent>
                )}
              </Card>
            </TabsContent>

            <TabsContent value="activity" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Activity Timeline</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                      <div>
                        <div className="font-medium">Lead Created</div>
                        <div className="text-sm text-gray-500">{new Date(lead.created_at).toLocaleString()}</div>
                        <div className="text-sm text-gray-600 mt-1">Lead submitted via {lead.source}</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                      <div>
                        <div className="font-medium">Status Updated</div>
                        <div className="text-sm text-gray-500">{new Date(lead.date_entered).toLocaleString()}</div>
                        <div className="text-sm text-gray-600 mt-1">Status changed to "{lead.status}"</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        ) : (
          <div className="text-center py-8 text-gray-500">Lead not found</div>
        )}

        <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button className="bg-blue-600 hover:bg-blue-700">Edit Lead</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
