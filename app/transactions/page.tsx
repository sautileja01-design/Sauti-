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

export default function TransactionsPage() {
  const router = useRouter();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [formData, setFormData] = useState({
    product: '',
    quantity: '',
    revenue: '',
    date: new Date().toISOString().split('T')[0],
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState('');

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
  }, [router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.product || !formData.quantity || !formData.revenue) {
      setError('All fields are required');
      return;
    }

    if (isNaN(Number(formData.quantity)) || isNaN(Number(formData.revenue))) {
      setError('Quantity and revenue must be numbers');
      return;
    }

    let updatedTransactions;
    if (editingId) {
      updatedTransactions = transactions.map((t) =>
        t.id === editingId
          ? {
              ...t,
              product: formData.product,
              quantity: Number(formData.quantity),
              revenue: Number(formData.revenue),
              date: formData.date,
            }
          : t
      );
      setEditingId(null);
    } else {
      const newTransaction: Transaction = {
        id: Date.now().toString(),
        product: formData.product,
        quantity: Number(formData.quantity),
        revenue: Number(formData.revenue),
        date: formData.date,
      };
      updatedTransactions = [...transactions, newTransaction];
    }

    setTransactions(updatedTransactions);
    localStorage.setItem('transactions', JSON.stringify(updatedTransactions));
    setFormData({
      product: '',
      quantity: '',
      revenue: '',
      date: new Date().toISOString().split('T')[0],
    });
  };

  const handleEdit = (transaction: Transaction) => {
    setFormData({
      product: transaction.product,
      quantity: transaction.quantity.toString(),
      revenue: transaction.revenue.toString(),
      date: transaction.date,
    });
    setEditingId(transaction.id);
  };

  const handleDelete = (id: string) => {
    const updatedTransactions = transactions.filter((t) => t.id !== id);
    setTransactions(updatedTransactions);
    localStorage.setItem('transactions', JSON.stringify(updatedTransactions));
  };

  return (
    <div className="space-y-8">
      <h1 className="text-4xl font-bold text-gray-800">Transactions</h1>

      {/* Add Transaction Form */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">
          {editingId ? 'Edit Transaction' : 'Add Transaction'}
        </h2>

        {error && (
          <div className="mb-6 p-4 bg-red-100 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            name="product"
            placeholder="Product Name"
            value={formData.product}
            onChange={handleChange}
            className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
          />
          <input
            type="number"
            name="quantity"
            placeholder="Quantity"
            value={formData.quantity}
            onChange={handleChange}
            className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
          />
          <input
            type="number"
            name="revenue"
            placeholder="Revenue (KES)"
            value={formData.revenue}
            onChange={handleChange}
            className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
          />
          <input
            type="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
          />
          <button
            type="submit"
            className="md:col-span-2 py-3 bg-primary text-white font-bold rounded-lg hover:bg-blue-700 transition-colors"
          >
            {editingId ? 'Update Transaction' : 'Add Transaction'}
          </button>
        </form>
      </div>

      {/* Transactions List */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">Transaction History</h2>
        {transactions.length === 0 ? (
          <p className="text-gray-600">No transactions yet. Add one to get started!</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-4 py-3 font-semibold text-gray-700">Date</th>
                  <th className="px-4 py-3 font-semibold text-gray-700">Product</th>
                  <th className="px-4 py-3 font-semibold text-gray-700">Quantity</th>
                  <th className="px-4 py-3 font-semibold text-gray-700">Revenue</th>
                  <th className="px-4 py-3 font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {transactions
                  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                  .map((transaction) => (
                    <tr key={transaction.id} className="border-t">
                      <td className="px-4 py-3 text-gray-800">
                        {new Date(transaction.date).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-gray-800">{transaction.product}</td>
                      <td className="px-4 py-3 text-gray-800">{transaction.quantity}</td>
                      <td className="px-4 py-3 text-gray-800 font-semibold">
                        KES {transaction.revenue.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 space-x-2">
                        <button
                          onClick={() => handleEdit(transaction)}
                          className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(transaction.id)}
                          className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
                        >
                          Delete
                        </button>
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
