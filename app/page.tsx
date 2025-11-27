'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ChevronLeft, Send, RotateCcw, Trash2, Globe, Settings } from 'lucide-react'

// Language configuration
const LANGUAGES = [
  { id: 'hindi', name: 'Hindi', nativeName: 'हिंदी', agentId: '6928af7ccebc7452a28fdcc1', script: 'Devanagari/Roman' },
  { id: 'tamil', name: 'Tamil', nativeName: 'தமிழ்', agentId: '6928af81642e89081dda2928', script: 'Tamil' },
  { id: 'telugu', name: 'Telugu', nativeName: 'తెలుగు', agentId: '6928af95cebc7452a28fdcc2', script: 'Telugu' },
  { id: 'marathi', name: 'Marathi', nativeName: 'मराठी', agentId: '6928af9d74293a73c7361836', script: 'Devanagari' },
  { id: 'bengali', name: 'Bengali', nativeName: 'বাংলা', agentId: '6928afb174293a73c736183a', script: 'Bengali' },
  { id: 'kannada', name: 'Kannada', nativeName: 'ಕನ್ನಡ', agentId: '6928afb6cebc7452a28fdcc6', script: 'Kannada' },
  { id: 'malayalam', name: 'Malayalam', nativeName: 'മലയാളം', agentId: '6928afc9642e89081dda2929', script: 'Malayalam' },
  { id: 'gujarati', name: 'Gujarati', nativeName: 'ગુજરાતી', agentId: '6928afcee758b644132e86f9', script: 'Gujarati' },
  { id: 'punjabi', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', agentId: '6928afdee758b644132e86fa', script: 'Gurmukhi' },
]

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  translatedText?: string
  contextNotes?: string
  learningTips?: string
  formalAlternative?: string
  pronunciationGuide?: string
  timestamp: Date
}

function LanguageDashboard({ onSelectLanguage }: { onSelectLanguage: (lang: any) => void }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-blue-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-4">
            <Globe className="w-8 h-8 text-orange-600" />
            <h1 className="text-4xl font-bold text-gray-900">Indian Language Translator</h1>
          </div>
          <p className="text-lg text-gray-600">Learn conversational Hindi, Tamil, Telugu, Marathi, Bengali, Kannada, Malayalam, Gujarati, and Punjabi</p>
        </div>

        {/* Language Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {LANGUAGES.map((lang) => (
            <button
              key={lang.id}
              onClick={() => onSelectLanguage(lang)}
              className="group relative overflow-hidden rounded-xl border-2 border-gray-200 bg-white p-6 text-left transition-all duration-300 hover:border-orange-400 hover:shadow-xl hover:scale-105"
            >
              {/* Gradient background */}
              <div className="absolute inset-0 bg-gradient-to-br from-orange-400/10 to-blue-400/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

              <div className="relative z-10">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{lang.name}</h3>
                <p className="text-3xl font-bold text-orange-600 mb-2">{lang.nativeName}</p>
                <p className="text-sm text-gray-600 mb-4">Script: {lang.script}</p>
                <p className="text-sm text-gray-500 mb-4">Conversational {lang.name} ↔ English</p>
                <div className="flex items-center gap-2 text-blue-600 font-medium">
                  <span>Select Language</span>
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-12 pt-8 border-t border-gray-200">
          <p className="text-center text-gray-500 text-sm">Each language has a dedicated AI agent for authentic, conversational translations</p>
        </div>
      </div>
    </div>
  )
}

function TranslationChatInterface({ language, onBack }: { language: any; onBack: () => void }) {
  const [messages, setMessages] = useState<Message[]>([])
  const [inputValue, setInputValue] = useState('')
  const [selectedLanguage, setSelectedLanguage] = useState(language)
  const [loading, setLoading] = useState(false)
  const [expandedContext, setExpandedContext] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages])

  const handleTranslate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputValue.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputValue,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInputValue('')
    setLoading(true)

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: inputValue,
          agent_id: selectedLanguage.agentId,
        }),
      })

      const data = await response.json()

      if (data.success && data.response) {
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: inputValue,
          translatedText: data.response?.result?.translation || data.response?.translation || 'Translation not available',
          contextNotes: data.response?.result?.context_notes || data.response?.context_notes || '',
          learningTips: data.response?.result?.learning_tips || data.response?.learning_tips || '',
          formalAlternative: data.response?.result?.formal_alternative || data.response?.formal_alternative || '',
          pronunciationGuide: data.response?.result?.pronunciation_guide || data.response?.pronunciation_guide || '',
          timestamp: new Date(),
        }
        setMessages((prev) => [...prev, assistantMessage])
      }
    } catch (error) {
      console.error('Translation error:', error)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: inputValue,
        translatedText: 'Error processing translation. Please try again.',
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setLoading(false)
    }
  }

  const handleClearChat = () => {
    setMessages([])
    setExpandedContext(null)
  }

  const handleLanguageSwitch = (newLang: any) => {
    setSelectedLanguage(newLang)
    setMessages([])
    setExpandedContext(null)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-gray-700" />
            </button>
            <div>
              <h2 className="text-xl font-bold text-gray-900">{selectedLanguage.name} Translation</h2>
              <p className="text-sm text-gray-500">{selectedLanguage.nativeName}</p>
            </div>
          </div>

          {/* Language Selector */}
          <Select value={selectedLanguage.id} onValueChange={(value) => {
            const newLang = LANGUAGES.find((l) => l.id === value)
            if (newLang) handleLanguageSwitch(newLang)
          }}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Select language" />
            </SelectTrigger>
            <SelectContent>
              {LANGUAGES.map((lang) => (
                <SelectItem key={lang.id} value={lang.id}>
                  {lang.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Action Buttons */}
          <button
            onClick={handleClearChat}
            className="ml-4 p-2 hover:bg-gray-100 rounded-lg transition-colors"
            title="Clear chat"
          >
            <Trash2 className="w-5 h-5 text-gray-700" />
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <ScrollArea className="flex-1 px-4 py-6">
        <div className="max-w-4xl mx-auto space-y-4">
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-96">
              <div className="text-center">
                <Globe className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">Start typing to translate</p>
                <p className="text-gray-400 text-sm mt-2">Type in {selectedLanguage.name} or English</p>
              </div>
            </div>
          ) : (
            messages.map((message, index) => (
              <div
                key={message.id}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} mb-4`}
              >
                <div
                  className={`max-w-2xl ${
                    message.role === 'user'
                      ? 'bg-blue-600 text-white rounded-lg rounded-tr-none'
                      : 'bg-white border border-gray-200 rounded-lg rounded-tl-none shadow-sm'
                  } p-4`}
                >
                  {message.role === 'user' ? (
                    <p className="text-sm">{message.content}</p>
                  ) : (
                    <div className="space-y-3">
                      {/* Translation */}
                      <div>
                        <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Translation</p>
                        <p className="text-base font-semibold text-gray-900">{message.translatedText}</p>
                      </div>

                      {/* Context Notes */}
                      {message.contextNotes && (
                        <div>
                          <button
                            onClick={() => setExpandedContext(expandedContext === message.id ? null : message.id)}
                            className="text-xs font-semibold text-blue-600 hover:text-blue-700 uppercase flex items-center gap-1"
                          >
                            <span>Context & Culture</span>
                            <span className={`transition-transform ${expandedContext === message.id ? 'rotate-180' : ''}`}>▼</span>
                          </button>
                          {expandedContext === message.id && (
                            <p className="text-sm text-gray-600 mt-2 bg-gray-50 p-2 rounded">{message.contextNotes}</p>
                          )}
                        </div>
                      )}

                      {/* Learning Tips */}
                      {message.learningTips && (
                        <div>
                          <p className="text-xs font-semibold text-green-600 uppercase mb-1">Learning Tip</p>
                          <p className="text-sm text-gray-700 bg-green-50 p-2 rounded">{message.learningTips}</p>
                        </div>
                      )}

                      {/* Formal Alternative */}
                      {message.formalAlternative && (
                        <div>
                          <p className="text-xs font-semibold text-purple-600 uppercase mb-1">Formal Version</p>
                          <p className="text-sm text-gray-700 bg-purple-50 p-2 rounded">{message.formalAlternative}</p>
                        </div>
                      )}

                      {/* Pronunciation */}
                      {message.pronunciationGuide && (
                        <div>
                          <p className="text-xs font-semibold text-orange-600 uppercase mb-1">Pronunciation</p>
                          <p className="text-sm text-gray-700 bg-orange-50 p-2 rounded font-mono">{message.pronunciationGuide}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
          <div ref={scrollRef} />
        </div>
      </ScrollArea>

      {/* Input Area */}
      <div className="bg-white border-t border-gray-200 sticky bottom-0">
        <form onSubmit={handleTranslate} className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <Textarea
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    handleTranslate(e as any)
                  }
                }}
                placeholder={`Type in ${selectedLanguage.name} or English...`}
                className="resize-none max-h-32"
                rows={2}
              />
              <div className="absolute bottom-2 right-2 text-xs text-gray-400">
                {inputValue.length} / 1000
              </div>
            </div>
            <Button
              type="submit"
              disabled={loading || !inputValue.trim()}
              className="bg-blue-600 hover:bg-blue-700 text-white self-end"
            >
              {loading ? 'Translating...' : <Send className="w-5 h-5" />}
            </Button>
          </div>
          <p className="text-xs text-gray-500 mt-2">Press Shift+Enter for new line, Enter to translate</p>
        </form>
      </div>
    </div>
  )
}

export default function HomePage() {
  const [currentView, setCurrentView] = useState<'dashboard' | 'chat'>('dashboard')
  const [selectedLanguage, setSelectedLanguage] = useState<any>(null)

  const handleSelectLanguage = (lang: any) => {
    setSelectedLanguage(lang)
    setCurrentView('chat')
  }

  const handleBack = () => {
    setCurrentView('dashboard')
    setSelectedLanguage(null)
  }

  return (
    <>
      {currentView === 'dashboard' ? (
        <LanguageDashboard onSelectLanguage={handleSelectLanguage} />
      ) : (
        <TranslationChatInterface language={selectedLanguage} onBack={handleBack} />
      )}
    </>
  )
}
