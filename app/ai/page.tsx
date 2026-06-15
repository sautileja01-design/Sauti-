'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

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

interface Insight {
  title: string;
  description: string;
  icon: string;
  color: string;
}

export default function AIPage() {
  const router = useRouter();
  const [insights, setInsights] = useState<Insight[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);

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
  }, [router]);

  useEffect(() => {
    generateInsights();
  }, [transactions, inventory]);

  const generateInsights = () => {
    const newInsights: Insight[] = [];

    // Best-selling product
    if (transactions.length > 0) {
      const productMap: { [key: string]: number } = {};
      transactions.forEach((t) => {
        productMap[t.product] = (productMap[t.product] || 0) + t.quantity;
      });
      const topProduct = Object.entries(productMap).sort((a, b) => b[1] - a[1])[0];
      newInsights.push({
        title: 'Top Selling Product',
        description: `${topProduct[0]} is your best seller with ${topProduct[1]} units sold`,
        icon: '🏆',
        color: 'from-yellow-50 to-yellow-100',
      });
    }

    // Revenue trend
    if (transactions.length > 0) {
      const now = new Date();
      const thisMonth = transactions.filter(
        (t) => new Date(t.date).getMonth() === now.getMonth()
      );
      const lastMonth = transactions.filter(
        (t) => new Date(t.date).getMonth() === now.getMonth() - 1
      );
      const thisMonthRevenue = thisMonth.reduce((sum, t) => sum + t.revenue, 0);
      const lastMonthRevenue = lastMonth.reduce((sum, t) => sum + t.revenue, 0);
      const trend = thisMonthRevenue > lastMonthRevenue ? 'growing' : 'declining';
      newInsights.push({
        title: 'Revenue Trend',
        description: `Your revenue is ${trend} ${trend === 'growing' ? '📈' : '📉'}. This month: KES ${thisMonthRevenue}`,
        icon: '📊',
        color: 'from-blue-50 to-blue-100',
      });
    }

    // Low stock alert
    const lowStockItems = inventory.filter((item) => item.stock < 5);
    if (lowStockItems.length > 0) {
      newInsights.push({
        title: 'Restock Needed',
        description: `${lowStockItems.map((i) => i.product).join(', ')} ${lowStockItems.length === 1 ? 'needs' : 'need'} restocking soon!`,
        icon: '📦',
        color: 'from-red-50 to-red-100',
      });
    }

    // Average transaction value
    if (transactions.length > 0) {
      const avgValue = transactions.reduce((sum, t) => sum + t.revenue, 0) / transactions.length;
      newInsights.push({
        title: 'Average Sale Value',
        description: `Your average sale is KES ${Math.round(avgValue)}`,
        icon: '💰',
        color: 'from-green-50 to-green-100',
      });
    }

    // Total inventory value
    if (inventory.length > 0) {
      const avgPrice = transactions.length > 0
        ? transactions.reduce((sum, t) => sum + t.revenue, 0) / transactions.reduce((sum, t) => sum + t.quantity, 1)
        : 0;
      const inventoryValue = Math.round(inventory.reduce((sum, item) => sum + item.stock * avgPrice, 0));
      newInsights.push({
        title: 'Estimated Inventory Value',
        description: `Your current inventory is worth approximately KES ${inventoryValue}`,
        icon: '📈',
        color: 'from-purple-50 to-purple-100',
      });
    }

    if (newInsights.length === 0) {
      newInsights.push({
        title: 'Get Started',
        description: 'Add transactions and inventory items to get AI-powered insights about your business',
        icon: '🚀',
        color: 'from-gray-50 to-gray-100',
      });
    }

    setInsights(newInsights);
  };

  return (
    <div className="space-y-8">
      <h1 className="text-4xl font-bold text-gray-800">AI Insights</h1>

      <div className="bg-gradient-to-r from-primary to-secondary text-white p-8 rounded-lg shadow-lg">
        <h2 className="text-2xl font-bold mb-2">Smart Business Recommendations</h2>
        <p>Powered by intelligent analysis of your sales and inventory data</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {insights.map((insight, index) => (
          <div
            key={index}
            className={`bg-gradient-to-br ${insight.color} p-8 rounded-lg shadow-md border-l-4 border-primary`}
          >
            <div className="text-5xl mb-4">{insight.icon}</div>
            <h3 className="text-xl font-bold text-gray-800 mb-3">{insight.title}</h3>
            <p className="text-gray-700 leading-relaxed">{insight.description}</p>
          </div>
        ))}
      </div>

      {/* Additional Tips */}
      <div className="bg-white p-8 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">💡 Tips for Growth</h2>
        <ul className="space-y-4">
          <li className="flex items-start gap-4">
            <span className="text-2xl">✅</span>
            <div>
              <p className="font-bold text-gray-800">Record all transactions</p>
              <p className="text-gray-600 text-sm">The more data you add, the better insights you get</p>
            </div>
          </li>
          <li className="flex items-start gap-4">
            <span className="text-2xl">✅</span>
            <div>
              <p className="font-bold text-gray-800">Keep inventory updated</p>
              <p className="text-gray-600 text-sm">Regular updates help you avoid stockouts</p>
            </div>
          </li>
          <li className="flex items-start gap-4">
            <span className="text-2xl">✅</span>
            <div>
              <p className="font-bold text-gray-800">Monitor trends</p>
              <p className="text-gray-600 text-sm">Check insights regularly to spot patterns and opportunities</p>
            </div>
          </li>
        </ul>
      </div>
    </div>
  );
}
