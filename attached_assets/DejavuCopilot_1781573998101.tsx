'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, AlertCircle, CheckCircle, Clock, DollarSign, TrendingUp, ChevronRight } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface Alert {
  id: string;
  type: 'overdue' | 'expiring' | 'stale' | 'atrisk' | 'contact';
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
}

const ALERTS: Alert[] = [
  {
    id: '1',
    type: 'overdue',
    title: 'Overdue Renewals',
    description: '3 renewals due within 7 days',
    icon: <AlertCircle className="w-4 h-4" />,
    color: 'text-red-600 bg-red-50',
  },
  {
    id: '2',
    type: 'expiring',
    title: 'Policies Expiring',
    description: '7 policies expire within 30 days',
    icon: <Clock className="w-4 h-4" />,
    color: 'text-orange-600 bg-orange-50',
  },
  {
    id: '3',
    type: 'stale',
    title: 'Pending Submissions',
    description: '24 submissions awaiting action',
    icon: <Clock className="w-4 h-4" />,
    color: 'text-blue-600 bg-blue-50',
  },
  {
    id: '4',
    type: 'atrisk',
    title: 'Trucking Risks',
    description: '4 trucking risks awaiting underwriting',
    icon: <AlertCircle className="w-4 h-4" />,
    color: 'text-amber-600 bg-amber-50',
  },
];

const SUGGESTED_ACTIONS = [
  'Which renewals should I prioritize?',
  'Show trucking renewals due in 30 days',
  "What's my production this month?",
  "Who hasn't been contacted in 60 days?",
];

export default function DejavuCopilot() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Good morning, Wael! 👋 Here\'s your brief for today.',
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (text?: string) => {
    const messageText = text || inputValue.trim();
    if (!messageText) return;

    const userMessage: Message = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: messageText,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    // Simulate AI response with a delay
    setTimeout(() => {
      const assistantMessage: Message = {
        id: `msg-${Date.now() + 1}`,
        role: 'assistant',
        content: generateMockResponse(messageText),
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
      setIsLoading(false);
    }, 800);
  };

  const generateMockResponse = (userMessage: string): string => {
    const message = userMessage.toLowerCase();

    if (message.includes('prioritize') || message.includes('renewals')) {
      return 'Based on your portfolio, here are your top 3 renewal priorities:\n\n1. **GreenBoss Services** (14 days) - $18,450 premium, currently At Risk due to pending UW review.\n\n2. **Metro Unlimited** (20 days) - $12,980 premium, At Risk due to no recent contact.\n\n3. **Alaska Trucking Co** (27 days) - $9,760 premium, Active but upcoming.\n\nI recommend reaching out to GreenBoss first to expedite underwriting review.';
    }

    if (message.includes('production') || message.includes('mtd')) {
      return 'Your YTD production breakdown:\n\n📊 **Premium MTD: $126,430** (+18% vs last month)\n\n• Trucking: $54,200 (43%)\n• Limousine/Transportation: $38,650 (31%)\n• General Liability: $22,100 (18%)\n• Workers Comp: $11,480 (8%)\n\nTrucking is your strongest vertical. Great momentum!';
    }

    if (message.includes('contact') || message.includes('60 days')) {
      return 'Clients not contacted in 60+ days:\n\n1. **Metro Unlimited** - 68 days, Account value: $12,980\n2. **Sunrise Hotel Group** - 72 days, Account value: $8,450\n3. **Evergreen Landscaping** - 65 days, Account value: $5,200\n\nI\'d recommend scheduling proactive renewal calls this week.';
    }

    if (message.includes('trucking')) {
      return 'Trucking renewals due in 30 days:\n\n1. **GreenBoss Services** (14d) - $18,450 - At Risk\n2. **Alaska Trucking Co** (27d) - $9,760 - Active\n3. **Sierra Summit Ventures** (34d) - $7,250 - Watch\n\nAll three are in good standing with their carriers. Focus on GreenBoss renewal documentation.';
    }

    return 'I understand you\'re asking about "' + userMessage + '". I can help you with:\n\n• Renewal prioritization\n• Production analysis\n• Overdue items\n• Client contact recommendations\n• Submission status\n• Task recommendations\n\nWhat would you like to know?';
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-white to-blue-50">
      {/* Header */}
      <div className="sticky top-0 bg-white border-b border-gray-200 p-4">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900">DejavÜ</h3>
            <p className="text-xs text-gray-500">powered by OpenAI</p>
          </div>
        </div>
        <p className="text-xs text-gray-600 mt-3">Good morning, Wael 👋</p>
        <p className="text-xs text-gray-600">Here's your brief for today.</p>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Alerts Section */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wide px-1">Critical Alerts</h4>
          {ALERTS.map((alert) => (
            <div key={alert.id} className={`rounded-lg p-3 ${alert.color} cursor-pointer hover:opacity-80 transition-opacity`}>
              <div className="flex items-start gap-2">
                <div className="mt-0.5">{alert.icon}</div>
                <div className="flex-1">
                  <p className="text-xs font-semibold text-gray-900">{alert.title}</p>
                  <p className="text-xs text-gray-700 mt-0.5">{alert.description}</p>
                </div>
                <ChevronRight className="w-4 h-4 opacity-50 flex-shrink-0" />
              </div>
            </div>
          ))}
        </div>

        {/* Recommended Actions */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wide px-1">Recommended Actions</h4>
          <div className="space-y-1">
            {[
              { icon: '📋', title: 'Contact 3 clients with overdue renewals' },
              { icon: '✅', title: 'Review 4 submissions awaiting UW' },
              { icon: '📧', title: 'Send 7 renewal quotes' },
            ].map((action, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2 p-2 rounded-lg bg-white border border-gray-200 hover:border-gray-300 cursor-pointer transition-colors"
              >
                <span className="text-sm">{action.icon}</span>
                <p className="text-xs text-gray-700 leading-tight">{action.title}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Chat Messages */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wide px-1">Chat</h4>
          <div className="space-y-2 min-h-64 max-h-64 overflow-y-auto">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs px-3 py-2 rounded-lg text-xs ${
                    message.role === 'user'
                      ? 'bg-blue-600 text-white rounded-br-none'
                      : 'bg-gray-100 text-gray-900 rounded-bl-none'
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words">{message.content}</p>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 text-gray-900 px-3 py-2 rounded-lg rounded-bl-none text-xs">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Quick Actions */}
        <div className="space-y-2">
          <p className="text-xs text-gray-600 px-1">Quick questions:</p>
          <div className="grid grid-cols-1 gap-1">
            {SUGGESTED_ACTIONS.slice(0, 2).map((action, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(action)}
                className="text-left text-xs px-2 py-1 rounded-lg bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-colors truncate"
              >
                {action}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Chat Input Footer */}
      <div className="sticky bottom-0 bg-white border-t border-gray-200 p-4 space-y-2">
        <div className="flex gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Ask DejavÜ anything..."
            className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={!inputValue.trim() || isLoading}
            className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <p className="text-xs text-gray-500 text-center">
          DejavÜ can make mistakes. Verify important information.
        </p>
      </div>
    </div>
  );
}
