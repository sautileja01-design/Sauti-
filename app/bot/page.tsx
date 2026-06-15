'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

interface Transaction {
  id: string;
  product: string;
  quantity: number;
  revenue: number;
  date: string;
}

interface InventoryItem {
  id: string;
  product: string;
  stock: number;
}

export default function BotPage() {
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const user = localStorage.getItem('user');
    if (!user) {
      router.push('/login');
      return;
    }

    const storedTransactions = localStorage.getItem('transactions');
    if (storedTransactions) {
      setTransactions(JSON.parse(storedTransactions));
    }

    const storedInventory = localStorage.getItem('inventory');
    if (storedInventory) {
      setInventory(JSON.parse(storedInventory));
    }

    // Welcome message
    const welcomeMsg: Message = {
      id: '0',
      text: "Hello! I'm SautiBot 🤖. I can help you with sales summaries, inventory status, product recommendations, and more. What would you like to know?",
      sender: 'bot',
      timestamp: new Date(),
    };
    setMessages([welcomeMsg]);
  }, [router]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const generateBotResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase();

    // Sales summary
    if (
      lowerMessage.includes('sales') ||
      lowerMessage.includes('revenue') ||
      lowerMessage.includes('how much')
    ) {
      const totalRevenue = transactions.reduce((sum, t) => sum + t.revenue, 0);
      const totalSales = transactions.length;
      return `📊 Sales Summary:\nTotal Revenue: KES ${totalRevenue.toLocaleString()}\nTotal Sales: ${totalSales} transactions\nAverage per sale: KES ${totalSales > 0 ? Math.round(totalRevenue / totalSales) : 0}`;
    }

    // Inventory status
    if (
      lowerMessage.includes('inventory') ||
      lowerMessage.includes('stock') ||
      lowerMessage.includes('product')
    ) {
      const lowStockItems = inventory.filter((item) => item.stock < 5);
      let response = `📦 Inventory Status:\n${inventory.length} products in stock.\n`;
      if (lowStockItems.length > 0) {
        response += `⚠️ Low stock: ${lowStockItems.map((i) => `${i.product} (${i.stock} units)`).join(', ')}`;
      } else {
        response += 'All items have healthy stock levels!';
      }
      return response;
    }

    // Best product
    if (
      lowerMessage.includes('best') ||
      lowerMessage.includes('top') ||
      lowerMessage.includes('popular')
    ) {
      if (transactions.length === 0) {
        return '📈 No sales data yet. Add some transactions to see your best-selling products!';
      }
      const productMap: { [key: string]: number } = {};
      transactions.forEach((t) => {
        productMap[t.product] = (productMap[t.product] || 0) + t.quantity;
      });
      const topProduct = Object.entries(productMap).sort((a, b) => b[1] - a[1])[0];
      return `🏆 Top Product: ${topProduct[0]} with ${topProduct[1]} units sold!`;
    }

    // Growth tips
    if (
      lowerMessage.includes('grow') ||
      lowerMessage.includes('improve') ||
      lowerMessage.includes('tip')
    ) {
      const tips = [
        '💡 Focus on your best-selling products',
        '💡 Keep inventory levels healthy to avoid stockouts',
        '💡 Track all transactions for better insights',
        '💡 Diversify your product offerings',
        '💡 Monitor seasonal trends',
      ];
      return tips[Math.floor(Math.random() * tips.length)];
    }

    // Help
    if (lowerMessage.includes('help') || lowerMessage.includes('what can')) {
      return `I can help you with:\n✅ Sales summaries\n✅ Inventory status\n✅ Best-selling products\n✅ Growth tips\n✅ General business advice\n\nJust ask me anything!`;
    }

    // Default response
    return 'I understand you asked: "' + userMessage + '". I can help with sales data, inventory, product insights, and business tips. Try asking about your sales, inventory status, or best-selling products!';
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    // Add user message
    const userMsg: Message = {
      id: Date.now().toString(),
      text: input,
      sender: 'user',
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);

    // Generate and add bot response
    setTimeout(() => {
      const botResponse = generateBotResponse(input);
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: botResponse,
        sender: 'bot',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMsg]);
    }, 500);

    setInput('');
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <h1 className="text-4xl font-bold text-gray-800">SautiBot 🤖</h1>

      <div className="bg-gradient-to-r from-primary to-secondary text-white p-6 rounded-lg">
        <p className="text-lg">Your AI business assistant. Ask about sales, inventory, trends, and growth tips!</p>
      </div>

      {/* Chat Container */}
      <div className="bg-white rounded-lg shadow-lg h-96 flex flex-col">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs lg:max-w-md px-4 py-3 rounded-lg ${
                  message.sender === 'user'
                    ? 'bg-primary text-white rounded-br-none'
                    : 'bg-gray-100 text-gray-800 rounded-bl-none'
                }`}
              >
                <p className="text-sm whitespace-pre-wrap">{message.text}</p>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Form */}
        <div className="border-t p-4 bg-gray-50">
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask me anything about your business..."
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
            />
            <button
              type="submit"
              className="px-6 py-3 bg-primary text-white font-bold rounded-lg hover:bg-blue-700 transition-colors"
            >
              Send
            </button>
          </form>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-lg font-bold text-gray-800 mb-4">Quick Questions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            'What are my sales today?',
            'What\'s my inventory status?',
            'What\'s my top product?',
            'How can I grow my business?',
          ].map((question) => (
            <button
              key={question}
              onClick={() => {
                setInput(question);
                setTimeout(() => {
                  const userMsg: Message = {
                    id: Date.now().toString(),
                    text: question,
                    sender: 'user',
                    timestamp: new Date(),
                  };
                  setMessages((prev) => [...prev, userMsg]);
                  const botResponse = generateBotResponse(question);
                  const botMsg: Message = {
                    id: (Date.now() + 1).toString(),
                    text: botResponse,
                    sender: 'bot',
                    timestamp: new Date(),
                  };
                  setMessages((prev) => [...prev, botMsg]);
                }, 300);
              }}
              className="px-4 py-3 border border-gray-300 rounded-lg text-left hover:bg-gray-50 transition-colors"
            >
              {question}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
