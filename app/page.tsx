'use client';

import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center px-4">
      <div className="text-center max-w-2xl">
        <h1 className="text-5xl md:text-6xl font-bold text-primary mb-6">
          SautiLeja
        </h1>
        <p className="text-xl md:text-2xl text-gray-700 mb-4 font-medium">
          Your Voice. Your Business. Your Financial Future.
        </p>
        <p className="text-gray-600 mb-12 text-lg">
          Empower your informal business with intelligent financial tools designed for women entrepreneurs in East Africa.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/register"
            className="px-8 py-4 bg-primary text-white rounded-lg font-bold hover:bg-blue-700 transition-colors text-lg"
          >
            Get Started
          </Link>
          <Link
            href="/login"
            className="px-8 py-4 bg-secondary text-white rounded-lg font-bold hover:bg-green-700 transition-colors text-lg"
          >
            Login
          </Link>
        </div>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-lg shadow-md">
            <div className="text-3xl mb-4">📊</div>
            <h3 className="font-bold text-lg mb-2">Track Sales</h3>
            <p className="text-gray-600 text-sm">Record and monitor your daily sales effortlessly</p>
          </div>
          <div className="bg-white p-8 rounded-lg shadow-md">
            <div className="text-3xl mb-4">📦</div>
            <h3 className="font-bold text-lg mb-2">Manage Inventory</h3>
            <p className="text-gray-600 text-sm">Keep track of your stock and get restock alerts</p>
          </div>
          <div className="bg-white p-8 rounded-lg shadow-md">
            <div className="text-3xl mb-4">🤖</div>
            <h3 className="font-bold text-lg mb-2">AI Insights</h3>
            <p className="text-gray-600 text-sm">Get smart recommendations to grow your business</p>
          </div>
        </div>
      </div>
    </div>
  );
}
