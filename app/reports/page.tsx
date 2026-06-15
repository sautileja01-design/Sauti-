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

export default function ReportsPage() {
  const router = useRouter();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [user, setUser] = useState<{ fullName: string; businessName: string } | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      router.push('/login');
      return;
    }
    const userData = JSON.parse(storedUser);
    setUser(userData);

    const storedTransactions = localStorage.getItem('transactions');
    if (storedTransactions) {
      setTransactions(JSON.parse(storedTransactions));
    }

    const storedInventory = localStorage.getItem('inventory');
    if (storedInventory) {
      setInventory(JSON.parse(storedInventory));
    }
  }, [router]);

  const downloadCSV = () => {
    let csv = 'SautiLeja Business Report\n';
    csv += `Generated: ${new Date().toLocaleDateString()}\n\n`;

    csv += 'TRANSACTIONS\n';
    csv += 'Date,Product,Quantity,Revenue\n';
    transactions.forEach((t) => {
      csv += `${t.date},${t.product},${t.quantity},${t.revenue}\n`;
    });

    csv += '\nINVENTORY\n';
    csv += 'Product,Stock\n';
    inventory.forEach((i) => {
      csv += `${i.product},${i.stock}\n`;
    });

    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv));
    element.setAttribute('download', `SautiLeja_Report_${new Date().getTime()}.csv`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const downloadPDF = () => {
    let content = `SautiLeja Business Report\n`;
    content += `${new Date().toLocaleDateString()}\n\n`;
    content += `Owner: ${user?.fullName}\n`;
    content += `Business: ${user?.businessName}\n\n`;

    content += `SUMMARY\n`;
    const totalRevenue = transactions.reduce((sum, t) => sum + t.revenue, 0);
    const totalSales = transactions.length;
    content += `Total Revenue: KES ${totalRevenue}\n`;
    content += `Total Transactions: ${totalSales}\n`;
    content += `Average Sale: KES ${totalSales > 0 ? Math.round(totalRevenue / totalSales) : 0}\n`;
    content += `Total Products: ${inventory.length}\n\n`;

    content += `TRANSACTIONS\n`;
    transactions.forEach((t) => {
      content += `${t.date} - ${t.product}: ${t.quantity} units @ KES ${t.revenue}\n`;
    });

    content += `\nINVENTORY\n`;
    inventory.forEach((i) => {
      content += `${i.product}: ${i.stock} units\n`;
    });

    const element = document.createElement('a');
    element.setAttribute(
      'href',
      'data:text/plain;charset=utf-8,' + encodeURIComponent(content)
    );
    element.setAttribute('download', `SautiLeja_Report_${new Date().getTime()}.txt`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const getTotalRevenue = () => {
    return transactions.reduce((sum, t) => sum + t.revenue, 0);
  };

  const getProductSummary = () => {
    const summary: { [key: string]: { quantity: number; revenue: number } } = {};
    transactions.forEach((t) => {
      if (!summary[t.product]) {
        summary[t.product] = { quantity: 0, revenue: 0 };
      }
      summary[t.product].quantity += t.quantity;
      summary[t.product].revenue += t.revenue;
    });
    return summary;
  };

  return (
    <div className="space-y-8">
      <h1 className="text-4xl font-bold text-gray-800">Reports</h1>

      {/* Download Section */}
      <div className="bg-gradient-to-r from-primary to-secondary text-white p-8 rounded-lg shadow-lg">
        <h2 className="text-2xl font-bold mb-4">Export Your Report</h2>
        <p className="mb-6">Download your business data in different formats for records and analysis</p>
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={downloadCSV}
            className="flex-1 px-6 py-3 bg-white text-primary font-bold rounded-lg hover:bg-gray-100 transition-colors"
          >
            📊 Download CSV
          </button>
          <button
            onClick={downloadPDF}
            onClick={downloadPDF}
            className="flex-1 px-6 py-3 bg-white text-primary font-bold rounded-lg hover:bg-gray-100 transition-colors"
          >
            📄 Download as Text
          </button>
        </div>
      </div>

      {/* Revenue Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <p className="text-gray-600 text-sm font-medium mb-2">Total Revenue</p>
          <p className="text-3xl font-bold text-primary">KES {getTotalRevenue().toLocaleString()}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <p className="text-gray-600 text-sm font-medium mb-2">Total Transactions</p>
          <p className="text-3xl font-bold text-secondary">{transactions.length}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <p className="text-gray-600 text-sm font-medium mb-2">Total Products</p>
          <p className="text-3xl font-bold text-purple-600">{inventory.length}</p>
        </div>
      </div>

      {/* Product Summary */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">Product Performance</h2>
        {transactions.length === 0 ? (
          <p className="text-gray-600">No transactions yet. Add some to see product performance!</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-4 py-3 font-semibold text-gray-700">Product</th>
                  <th className="px-4 py-3 font-semibold text-gray-700">Units Sold</th>
                  <th className="px-4 py-3 font-semibold text-gray-700">Total Revenue</th>
                  <th className="px-4 py-3 font-semibold text-gray-700">Avg Price</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(getProductSummary())
                  .sort((a, b) => b[1].revenue - a[1].revenue)
                  .map(([product, data]) => (
                    <tr key={product} className="border-t">
                      <td className="px-4 py-3 font-medium text-gray-800">{product}</td>
                      <td className="px-4 py-3 text-gray-800">{data.quantity}</td>
                      <td className="px-4 py-3 text-gray-800 font-semibold">
                        KES {data.revenue.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-gray-800">
                        KES {Math.round(data.revenue / data.quantity)}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Inventory Summary */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">Current Inventory</h2>
        {inventory.length === 0 ? (
          <p className="text-gray-600">No inventory items. Add some to get started!</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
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
                    <td className="px-4 py-3 font-medium text-gray-800">{item.product}</td>
                    <td className="px-4 py-3 text-gray-800">{item.stock} units</td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${
                          item.stock < 5
                            ? 'bg-red-100 text-red-700'
                            : 'bg-green-100 text-green-700'
                        }`}
                      >
                        {item.stock < 5 ? 'Low Stock' : 'Adequate'}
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
