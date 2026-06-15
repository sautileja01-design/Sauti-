'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface InventoryItem {
  id: string;
  product: string;
  stock: number;
}

export default function InventoryPage() {
  const router = useRouter();
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [formData, setFormData] = useState({
    product: '',
    stock: '',
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const user = localStorage.getItem('user');
    if (!user) {
      router.push('/login');
      return;
    }

    const storedInventory = localStorage.getItem('inventory');
    if (storedInventory) {
      setInventory(JSON.parse(storedInventory));
    }
  }, [router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.product || !formData.stock) {
      setError('All fields are required');
      return;
    }

    if (isNaN(Number(formData.stock))) {
      setError('Stock must be a number');
      return;
    }

    let updatedInventory;
    if (editingId) {
      updatedInventory = inventory.map((item) =>
        item.id === editingId
          ? {
              ...item,
              product: formData.product,
              stock: Number(formData.stock),
            }
          : item
      );
      setEditingId(null);
    } else {
      const newItem: InventoryItem = {
        id: Date.now().toString(),
        product: formData.product,
        stock: Number(formData.stock),
      };
      updatedInventory = [...inventory, newItem];
    }

    setInventory(updatedInventory);
    localStorage.setItem('inventory', JSON.stringify(updatedInventory));
    setFormData({ product: '', stock: '' });
  };

  const handleEdit = (item: InventoryItem) => {
    setFormData({
      product: item.product,
      stock: item.stock.toString(),
    });
    setEditingId(item.id);
  };

  const handleDelete = (id: string) => {
    const updatedInventory = inventory.filter((item) => item.id !== id);
    setInventory(updatedInventory);
    localStorage.setItem('inventory', JSON.stringify(updatedInventory));
  };

  const getLowStockItems = () => {
    return inventory.filter((item) => item.stock < 5);
  };

  return (
    <div className="space-y-8">
      <h1 className="text-4xl font-bold text-gray-800">Inventory Management</h1>

      {/* Low Stock Warning */}
      {getLowStockItems().length > 0 && (
        <div className="bg-red-100 border-l-4 border-red-500 p-6 rounded-lg">
          <p className="text-red-800 font-semibold">⚠️ Low Stock Alert</p>
          <p className="text-red-700 mt-2">
            {getLowStockItems().length} item(s) have low stock: {getLowStockItems().map((i) => i.product).join(', ')}
          </p>
        </div>
      )}

      {/* Add/Edit Inventory Form */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">
          {editingId ? 'Edit Product' : 'Add New Product'}
        </h2>

        {error && (
          <div className="mb-6 p-4 bg-red-100 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
            name="stock"
            placeholder="Stock Quantity"
            value={formData.stock}
            onChange={handleChange}
            className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
          />
          <button
            type="submit"
            className="py-3 bg-primary text-white font-bold rounded-lg hover:bg-blue-700 transition-colors"
          >
            {editingId ? 'Update' : 'Add Product'}
          </button>
        </form>
      </div>

      {/* Inventory List */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">Current Inventory</h2>
        {inventory.length === 0 ? (
          <p className="text-gray-600">No products in inventory yet. Add one to get started!</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {inventory.map((item) => (
              <div
                key={item.id}
                className={`p-6 rounded-lg border-2 ${
                  item.stock < 5 ? 'border-red-300 bg-red-50' : 'border-green-300 bg-green-50'
                }`}
              >
                <h3 className="text-lg font-bold text-gray-800 mb-2">{item.product}</h3>
                <p className="text-3xl font-bold text-primary mb-4">{item.stock} units</p>
                <p className="text-sm font-medium mb-4">
                  Status:{' '}
                  <span
                    className={item.stock < 5 ? 'text-red-600 font-bold' : 'text-green-600 font-bold'}
                  >
                    {item.stock < 5 ? 'Low Stock' : 'In Stock'}
                  </span>
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(item)}
                    className="flex-1 px-3 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="flex-1 px-3 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
