"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Search, X, Loader2, FileText, RefreshCw, ClipboardList, Users, Phone, Briefcase, ArrowRight } from "lucide-react"

interface SearchResult {
  id: string
  type: string
  title: string
  subtitle?: string
  description?: string
  url: string
  metadata?: Record<string, any>
}

const ICON_MAP: Record<string, React.ReactNode> = {
  submission: <ClipboardList className="w-3.5 h-3.5" />,
  renewal: <RefreshCw className="w-3.5 h-3.5" />,
  client: <Users className="w-3.5 h-3.5" />,
  user: <Briefcase className="w-3.5 h-3.5" />,
  call: <Phone className="w-3.5 h-3.5" />,
  carrier: <FileText className="w-3.5 h-3.5" />,
  policy: <FileText className="w-3.5 h-3.5" />,
  lead: <Users className="w-3.5 h-3.5" />,
}

const COLOR_MAP: Record<string, string> = {
  submission: "#22C55E",
  renewal: "#EF4444",
  client: "#3B82F6",
  user: "#8B5CF6",
  call: "#F59E0B",
  carrier: "#06B6D4",
  policy: "#8B5CF6",
  lead: "#F59E0B",
}

export default function GlobalSearchBox() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault()
        setOpen(true)
        setTimeout(() => inputRef.current?.focus(), 50)
      }
      if (e.key === "Escape") {
        setOpen(false)
        setQuery("")
      }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [])

  // Click outside to close
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", onClick)
    return () => document.removeEventListener("mousedown", onClick)
  }, [])

  // Search with debounce
  const debounceRef = useRef<ReturnType<typeof setTimeout>>()
  useEffect(() => {
    if (!query.trim()) {
      setResults([])
      setLoading(false)
      return
    }
    setLoading(true)
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`)
        if (res.ok) {
          const data = await res.json()
          setResults(data.results || [])
        }
      } catch {
        setResults([])
      } finally {
        setLoading(false)
      }
    }, 300)
    return () => clearTimeout(debounceRef.current)
  }, [query])

  // Reset selection when results change
  useEffect(() => {
    setSelectedIndex(0)
  }, [results.length])

  // Arrow key navigation
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setSelectedIndex((i) => Math.min(i + 1, results.length - 1))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setSelectedIndex((i) => Math.max(i - 1, 0))
    } else if (e.key === "Enter") {
      e.preventDefault()
      const selected = results[selectedIndex]
      if (selected) {
        router.push(selected.url)
        setOpen(false)
        setQuery("")
      }
    }
  }, [results, selectedIndex, router])

  const handleSelect = (result: SearchResult) => {
    router.push(result.url)
    setOpen(false)
    setQuery("")
  }

  return (
    <div ref={containerRef} className="relative flex-1 max-w-md">
      {/* Search Input */}
      <div
        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all duration-200 cursor-text ${
          open
            ? "border-blue-300 bg-blue-50/50 shadow-sm shadow-blue-500/10"
            : "border-gray-200 bg-gray-50 hover:border-gray-300"
        }`}
        onClick={() => {
          setOpen(true)
          inputRef.current?.focus()
        }}
      >
        <Search className="w-4 h-4 text-gray-400" />
        <input
          ref={inputRef}
          type="text"
          placeholder="Global Search..."
          className="flex-1 bg-transparent text-[13px] text-gray-700 placeholder:text-gray-400 outline-none"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setOpen(true)
          }}
          onKeyDown={handleKeyDown}
        />
        {query ? (
          <button
            onClick={(e) => {
              e.stopPropagation()
              setQuery("")
              inputRef.current?.focus()
            }}
            className="p-0.5 rounded hover:bg-gray-200 text-gray-400"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        ) : (
          <span className="text-[10px] font-medium text-gray-400 bg-white px-1.5 py-0.5 rounded border border-gray-200">
            ⌘K
          </span>
        )}
      </div>

      {/* Dropdown */}
      {open && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl border border-gray-200 shadow-lg shadow-black/10 z-50 overflow-hidden">
          {/* Search header */}
          <div className="px-3 py-2 border-b border-gray-100 flex items-center gap-2 text-[11px] text-gray-400">
            <Search className="w-3 h-3" />
            <span>{query ? `Searching for "${query}"` : "Start typing to search..."}</span>
          </div>

          {/* Results */}
          <div className="max-h-[400px] overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center gap-2 py-8 text-gray-400">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-[12px]">Searching...</span>
              </div>
            ) : results.length === 0 && query ? (
              <div className="py-6 text-center text-[12px] text-gray-400">
                No results found for "{query}"
              </div>
            ) : results.length === 0 ? (
              <div className="py-6 text-center text-[12px] text-gray-400">
                Type to search across submissions, renewals, clients, users, calls, and carriers
              </div>
            ) : (
              <div className="py-1">
                {results.map((result, index) => {
                  const color = COLOR_MAP[result.type] || "#6B7280"
                  const icon = ICON_MAP[result.type] || <Search className="w-3.5 h-3.5" />
                  const isSelected = index === selectedIndex
                  return (
                    <button
                      key={`${result.type}-${result.id}`}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors ${
                        isSelected ? "bg-blue-50" : "hover:bg-gray-50"
                      }`}
                      onClick={() => handleSelect(result)}
                      onMouseEnter={() => setSelectedIndex(index)}
                    >
                      <div
                        className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{ background: `${color}12`, color: color }}
                      >
                        {icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[12px] font-semibold text-gray-800 truncate">
                          {result.title}
                        </div>
                        <div className="text-[11px] text-gray-500 truncate">
                          {result.subtitle || result.description || ""}
                        </div>
                      </div>
                      <span
                        className="text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize flex-shrink-0"
                        style={{ background: `${color}12`, color: color }}
                      >
                        {result.type}
                      </span>
                      <ArrowRight className={`w-3.5 h-3.5 flex-shrink-0 transition-opacity ${isSelected ? "text-blue-500 opacity-100" : "text-gray-300 opacity-0"}`} />
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-3 py-2 border-t border-gray-100 bg-gray-50 flex items-center justify-between text-[10px] text-gray-400">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <kbd className="px-1 py-0.5 bg-white rounded border border-gray-200 text-[9px]">&uarr;</kbd>
                <kbd className="px-1 py-0.5 bg-white rounded border border-gray-200 text-[9px]">&darr;</kbd>
                <span>Navigate</span>
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1 py-0.5 bg-white rounded border border-gray-200 text-[9px]">Enter</kbd>
                <span>Select</span>
              </span>
            </div>
            <span className="flex items-center gap-1">
              <kbd className="px-1 py-0.5 bg-white rounded border border-gray-200 text-[9px]">Esc</kbd>
              <span>Close</span>
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
