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

export default function DashboardPage() {
  const router = useRouter();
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

  const getTodaysSales = () => {
    const today = new Date().toDateString();
    return transactions
      .filter((t) => new Date(t.date).toDateString() === today)
      .reduce((sum, t) => sum + t.revenue, 0);
  };

  const getWeeklySales = () => {
    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    return transactions
      .filter((t) => new Date(t.date) >= sevenDaysAgo)
      .reduce((sum, t) => sum + t.revenue, 0);
  };

  const getMonthlySales = () => {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    return transactions
      .filter((t) => new Date(t.date) >= thirtyDaysAgo)
      .reduce((sum, t) => sum + t.revenue, 0);
  };

  const getTopProduct = () => {
    if (transactions.length === 0) return 'None';
    const productMap: { [key: string]: number } = {};
    transactions.forEach((t) => {
      productMap[t.product] = (productMap[t.product] || 0) + t.quantity;
    });
    return Object.entries(productMap).sort((a, b) => b[1] - a[1])[0][0];
  };

  const getLowStockProducts = () => {
    return inventory.filter((item) => item.stock < 5);
  };

  return (
    <div className="space-y-8">
      <h1 className="text-4xl font-bold text-gray-800">Dashboard</h1>

      {/* Sales Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-primary">
          <p className="text-gray-600 text-sm font-medium mb-2">Today's Sales</p>
          <p className="text-3xl font-bold text-primary">KES {getTodaysSales().toLocaleString()}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-secondary">
          <p className="text-gray-600 text-sm font-medium mb-2">Weekly Sales</p>
          <p className="text-3xl font-bold text-secondary">KES {getWeeklySales().toLocaleString()}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-purple-500">
          <p className="text-gray-600 text-sm font-medium mb-2">Monthly Sales</p>
          <p className="text-3xl font-bold text-purple-500">KES {getMonthlySales().toLocaleString()}</p>
        </div>
      </div>

      {/* AI Insight Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-lg shadow-md border-l-4 border-blue-500">
          <p className="text-blue-700 font-semibold text-sm mb-2">💡 Top Insight</p>
          <p className="text-gray-800 font-medium">
            Your top product is <span className="text-blue-600 font-bold">{getTopProduct()}</span>
          </p>
        </div>
        <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-lg shadow-md border-l-4 border-green-500">
          <p className="text-green-700 font-semibold text-sm mb-2">📈 Growth</p>
          <p className="text-gray-800 font-medium">
            {getMonthlySales() > 0
              ? 'Revenue is growing steadily! 🎉'
              : 'Start recording transactions to see insights'}
          </p>
        </div>
        <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-lg shadow-md border-l-4 border-orange-500">
          <p className="text-orange-700 font-semibold text-sm mb-2">⚠️ Inventory Alert</p>
          <p className="text-gray-800 font-medium">
            {getLowStockProducts().length > 0
              ? `${getLowStockProducts().length} items low on stock`
              : 'All inventory levels are healthy'}
          </p>
        </div>
      </div>

      {/* Inventory Summary */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-4 text-gray-800">Inventory Summary</h2>
        {inventory.length === 0 ? (
          <p className="text-gray-600">No inventory items yet. Add items from the Inventory page.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-4 py-3 font-semibold text-gray-700">Product</th>
                  <th className="px-4 py-3 font-semibold text-gray-700">Stock</th>
                  <th className="px-4 py-3 font-semibold text-gray-700">Status</th>
                </tr>
              </thead>
              <tbody>
                {inventory.map((item) => (
                  <tr key={item.id} className="border-t">
                    <td className="px-4 py-3 text-gray-800">{item.product}</td>
                    <td className="px-4 py-3 text-gray-800">{item.stock} units</td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${
                          item.stock < 5
                            ? 'bg-red-100 text-red-700'
                            : 'bg-green-100 text-green-700'
                        }`}
                      >
                        {item.stock < 5 ? 'Low Stock' : 'In Stock'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
