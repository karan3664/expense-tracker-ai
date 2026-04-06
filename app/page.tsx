'use client';

import { useState } from 'react';
import axios from 'axios';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface Expense {
  id: string;
  category: string;
  amount: number;
  date: string;
  description: string;
}

export default function ExpenseTracker() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [budget, setBudget] = useState(5000);
  const [newExpense, setNewExpense] = useState({ category: 'Food', amount: '', description: '' });
  const [analysis, setAnalysis] = useState(null);
  const [advice, setAdvice] = useState('');
  const [loading, setLoading] = useState(false);

  const CATEGORIES = ['Food', 'Transport', 'Entertainment', 'Shopping', 'Bills', 'Healthcare', 'Other'];
  const COLORS = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE'];

  const addExpense = () => {
    if (!newExpense.amount || parseFloat(newExpense.amount) <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    const expense = {
      id: Date.now().toString(),
      category: newExpense.category,
      amount: parseFloat(newExpense.amount),
      date: new Date().toLocaleDateString(),
      description: newExpense.description
    };

    setExpenses([...expenses, expense]);
    setNewExpense({ category: 'Food', amount: '', description: '' });
  };

  const analyzeExpenses = async () => {
    setLoading(true);
    try {
      const res = await axios.post('/api/analyze', { expenses, budget });
      setAnalysis(res.data);
      setAdvice(res.data.advice);
    } catch (err) {
      alert('Failed to analyze expenses');
    }
    setLoading(false);
  };

  const getCategoryData = () => {
    const data: any = {};
    expenses.forEach(exp => {
      data[exp.category] = (data[exp.category] || 0) + exp.amount;
    });
    return Object.entries(data).map(([name, value]) => ({ name, value: parseFloat(value as any) }));
  };

  const totalSpent = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const remaining = budget - totalSpent;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 to-indigo-900 text-white p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">💰 Smart Expense Tracker</h1>
          <p className="text-gray-300">Track expenses and get AI-powered budget advice</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Add Expense Form */}
          <div className="bg-slate-800 rounded-lg p-6">
            <h2 className="text-2xl font-bold mb-6">📝 Add Expense</h2>
            
            <div className="space-y-4">
              {/* Budget Input */}
              <div>
                <label className="block text-sm font-semibold mb-2">Monthly Budget</label>
                <input
                  type="number"
                  value={budget}
                  onChange={(e) => setBudget(parseFloat(e.target.value))}
                  className="w-full p-2 bg-slate-700 rounded text-white"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-semibold mb-2">Category</label>
                <select
                  value={newExpense.category}
                  onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value })}
                  className="w-full p-2 bg-slate-700 rounded text-white"
                >
                  {CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Amount */}
              <div>
                <label className="block text-sm font-semibold mb-2">Amount</label>
                <input
                  type="number"
                  value={newExpense.amount}
                  onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
                  placeholder="0.00"
                  className="w-full p-2 bg-slate-700 rounded text-white"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-semibold mb-2">Description</label>
                <input
                  type="text"
                  value={newExpense.description}
                  onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
                  placeholder="What was this for?"
                  className="w-full p-2 bg-slate-700 rounded text-white"
                />
              </div>

              <button
                onClick={addExpense}
                className="w-full py-2 bg-green-600 hover:bg-green-700 rounded-lg font-bold"
              >
                Add Expense
              </button>
            </div>
          </div>

          {/* Summary */}
          <div className="bg-slate-800 rounded-lg p-6">
            <h2 className="text-2xl font-bold mb-6">📊 Summary</h2>

            <div className="space-y-4">
              <div className="bg-slate-700 p-4 rounded">
                <p className="text-gray-300">Budget</p>
                <p className="text-3xl font-bold text-blue-400">${budget}</p>
              </div>

              <div className="bg-slate-700 p-4 rounded">
                <p className="text-gray-300">Spent</p>
                <p className="text-3xl font-bold text-red-400">${totalSpent.toFixed(2)}</p>
              </div>

              <div className={`p-4 rounded ${remaining > 0 ? 'bg-green-900' : 'bg-red-900'}`}>
                <p className="text-gray-300">Remaining</p>
                <p className="text-3xl font-bold">${remaining.toFixed(2)}</p>
              </div>

              <div className="w-full bg-slate-700 rounded-full h-3 overflow-hidden">
                <div
                  className={`h-full transition-all ${remaining > 0 ? 'bg-green-600' : 'bg-red-600'}`}
                  style={{ width: `${Math.min((totalSpent / budget) * 100, 100)}%` }}
                />
              </div>

              <button
                onClick={analyzeExpenses}
                disabled={loading || expenses.length === 0}
                className="w-full py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-bold disabled:opacity-50"
              >
                {loading ? '🤖 Analyzing...' : '🤖 Get AI Advice'}
              </button>
            </div>
          </div>

          {/* Chart */}
          <div className="bg-slate-800 rounded-lg p-6">
            <h2 className="text-2xl font-bold mb-6">📈 Breakdown</h2>

            {getCategoryData().length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={getCategoryData()}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: $${value}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {getCategoryData().map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-gray-400">
                No expenses yet
              </div>
            )}
          </div>
        </div>

        {/* AI Advice */}
        {advice && (
          <div className="bg-gradient-to-r from-purple-800 to-pink-800 rounded-lg p-8 mt-8">
            <h2 className="text-2xl font-bold mb-4">💡 AI Budget Advisor</h2>
            <div className="bg-slate-900 rounded p-4 whitespace-pre-wrap text-gray-100">
              {advice}
            </div>
          </div>
        )}

        {/* Expense List */}
        <div className="bg-slate-800 rounded-lg p-6 mt-8">
          <h2 className="text-2xl font-bold mb-6">📋 Recent Expenses</h2>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {expenses.map(exp => (
              <div key={exp.id} className="flex justify-between items-center p-3 bg-slate-700 rounded">
                <div>
                  <p className="font-semibold">{exp.category}</p>
                  <p className="text-sm text-gray-400">{exp.description || 'No description'}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold">${exp.amount.toFixed(2)}</p>
                  <p className="text-sm text-gray-400">{exp.date}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
