import React, { useState, useMemo } from 'react';

const Pagecontent = () => {
    const [role, setRole] = useState('viewer');
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('all');
    const [sortBy, setSortBy] = useState('date');
    const [showAddForm, setShowAddForm] = useState(false);
    const [transactions, setTransactions] = useState([
        { id: 1, date: '2026-04-05', amount: 2500, category: 'Salary', type: 'income', description: 'Monthly Salary' },
        { id: 2, date: '2026-04-04', amount: 450, category: 'Groceries', type: 'expense', description: 'Weekly shopping' },
        { id: 3, date: '2026-04-03', amount: 1200, category: 'Rent', type: 'expense', description: 'Monthly rent' },
        { id: 4, date: '2026-04-02', amount: 80, category: 'Utilities', type: 'expense', description: 'Electric bill' },
        { id: 5, date: '2026-04-01', amount: 150, category: 'Entertainment', type: 'expense', description: 'Movie tickets' },
        { id: 6, date: '2026-03-30', amount: 5000, category: 'Freelance', type: 'income', description: 'Project payment' },
        { id: 7, date: '2026-03-28', amount: 120, category: 'Dining', type: 'expense', description: 'Restaurant' },
        { id: 8, date: '2026-03-25', amount: 2500, category: 'Salary', type: 'income', description: 'Monthly Salary' },
    ]);

    const [formData, setFormData] = useState({
        date: new Date().toISOString().split('T')[0],
        amount: '',
        category: 'Groceries',
        type: 'expense',
        description: ''
    });

    // Filter and sort transactions
    const filteredTransactions = useMemo(() => {
        let filtered = transactions.filter(t => {
            const matchesSearch = t.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                 t.category.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesType = filterType === 'all' || t.type === filterType;
            return matchesSearch && matchesType;
        });

        // Sort
        filtered.sort((a, b) => {
            if (sortBy === 'date') return new Date(b.date) - new Date(a.date);
            if (sortBy === 'amount') return b.amount - a.amount;
            if (sortBy === 'category') return a.category.localeCompare(b.category);
            return 0;
        });

        return filtered;
    }, [transactions, searchTerm, filterType, sortBy]);

    // Calculate statistics
    const stats = useMemo(() => {
        const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
        const totalExpenses = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
        const balance = totalIncome - totalExpenses;

        const categorySpending = {};
        transactions.filter(t => t.type === 'expense').forEach(t => {
            categorySpending[t.category] = (categorySpending[t.category] || 0) + t.amount;
        });

        const highestCategory = Object.entries(categorySpending).sort((a, b) => b[1] - a[1])[0] || ['N/A', 0];

        return { totalIncome, totalExpenses, balance, categorySpending, highestCategory };
    }, [transactions]);

    const handleAddTransaction = (e) => {
        e.preventDefault();
        if (formData.amount && formData.description) {
            const newTransaction = {
                id: Math.max(...transactions.map(t => t.id), 0) + 1,
                ...formData,
                amount: parseFloat(formData.amount)
            };
            setTransactions([newTransaction, ...transactions]);
            setFormData({
                date: new Date().toISOString().split('T')[0],
                amount: '',
                category: 'Groceries',
                type: 'expense',
                description: ''
            });
            setShowAddForm(false);
        }
    };

    const handleDeleteTransaction = (id) => {
        setTransactions(transactions.filter(t => t.id !== id));
    };

    const categoryColors = {
        'Salary': '#10b981',
        'Freelance': '#3b82f6',
        'Groceries': '#f59e0b',
        'Rent': '#ef4444',
        'Utilities': '#8b5cf6',
        'Entertainment': '#ec4899',
        'Dining': '#f97316'
    };

    return (
        <div className="min-h-screen bg-linear-to-br from-blue-50 via-white to-purple-50 p-6 md:p-8">
            {/* Header with Role Selector */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
                <div>
                    <h1 className="text-4xl md:text-5xl font-bold bg-linear-to-r from-purple-600 via-purple-500 to-indigo-600 bg-clip-text text-transparent">
                        Finance Dashboard
                    </h1>
                    <p className="text-gray-500 mt-2">Manage and track your finances</p>
                </div>
                <div className="flex items-center gap-3 bg-white px-5 py-3 rounded-xl shadow-md">
                    <label htmlFor="role" className="font-semibold text-gray-700">Role:</label>
                    <select
                        id="role"
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 bg-white"
                    >
                        <option value="viewer">Viewer</option>
                        <option value="admin">Admin</option>
                    </select>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {/* Balance Card */}
                <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-300 border-t-4 border-indigo-600">
                    <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Balance</h3>
                    <p className={`text-3xl font-bold mt-2 ${stats.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        ${stats.balance.toFixed(2)}
                    </p>
                    <p className="text-sm text-gray-400 mt-2">Available funds</p>
                </div>

                {/* Income Card */}
                <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-300 border-t-4 border-green-500">
                    <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Income</h3>
                    <p className="text-3xl font-bold text-green-600 mt-2">${stats.totalIncome.toFixed(2)}</p>
                    <p className="text-sm text-gray-400 mt-2">This month</p>
                </div>

                {/* Expense Card */}
                <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-300 border-t-4 border-red-500">
                    <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Expenses</h3>
                    <p className="text-3xl font-bold text-red-600 mt-2">${stats.totalExpenses.toFixed(2)}</p>
                    <p className="text-sm text-gray-400 mt-2">This month</p>
                </div>

                {/* Highest Spending Card */}
                <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-300 border-t-4 border-amber-500">
                    <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Highest Spending</h3>
                    <p className="text-3xl font-bold text-amber-600 mt-2">{stats.highestCategory[0]}</p>
                    <p className="text-sm text-gray-400 mt-2">${stats.highestCategory[1].toFixed(2)}</p>
                </div>
            </div>

            {/* Visualizations */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                {/* Spending Breakdown */}
                <div className="bg-white rounded-2xl p-8 shadow-lg">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">Spending Breakdown</h2>
                    <div className="space-y-4">
                        {Object.entries(stats.categorySpending).length > 0 ? (
                            Object.entries(stats.categorySpending)
                                .sort((a, b) => b[1] - a[1])
                                .map(([category, amount]) => (
                                    <div key={category}>
                                        <div className="flex justify-between items-center mb-2">
                                            <span className="font-semibold text-gray-800">{category}</span>
                                            <span className="font-bold text-gray-900">${amount.toFixed(2)}</span>
                                        </div>
                                        <div className="w-full bg-gray-200 rounded-full h-2">
                                            <div
                                                className="h-2 rounded-full transition-all duration-300"
                                                style={{
                                                    width: `${(amount / stats.totalExpenses) * 100}%`,
                                                    backgroundColor: categoryColors[category] || '#6b7280'
                                                }}
                                            ></div>
                                        </div>
                                    </div>
                                ))
                        ) : (
                            <p className="text-center text-gray-400 py-8">No expenses recorded</p>
                        )}
                    </div>
                </div>

                {/* Balance Trend */}
                <div className="bg-white rounded-2xl p-8 shadow-lg">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">Financial Summary</h2>
                    <div className="space-y-4">
                        <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#10b981' }}></div>
                            <div className="flex-1">
                                <p className="text-xs font-bold text-gray-500 uppercase">Income</p>
                                <p className="text-xl font-bold text-gray-900">${stats.totalIncome.toFixed(2)}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#ef4444' }}></div>
                            <div className="flex-1">
                                <p className="text-xs font-bold text-gray-500 uppercase">Expenses</p>
                                <p className="text-xl font-bold text-gray-900">${stats.totalExpenses.toFixed(2)}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#3b82f6' }}></div>
                            <div className="flex-1">
                                <p className="text-xs font-bold text-gray-500 uppercase">Balance</p>
                                <p className="text-xl font-bold text-gray-900">${stats.balance.toFixed(2)}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Insights Section */}
            <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Key Insights</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow flex items-center gap-4">
                        <div className="text-4xl">💰</div>
                        <p className="text-gray-700">
                            You spent <strong className="text-gray-900">${stats.totalExpenses.toFixed(2)}</strong> this month
                        </p>
                    </div>
                    <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow flex items-center gap-4">
                        <div className="text-4xl">📊</div>
                        <p className="text-gray-700">
                            <strong className="text-gray-900">{stats.highestCategory[0]}</strong> is your top spending category
                        </p>
                    </div>
                    <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow flex items-center gap-4">
                        <div className="text-4xl">✅</div>
                        <p className="text-gray-700">
                            You have a <strong className="text-gray-900">{stats.balance >= 0 ? 'positive' : 'negative'}</strong> balance
                        </p>
                    </div>
                </div>
            </div>

            {/* Transactions Section */}
            <div className="bg-white rounded-2xl p-8 shadow-lg">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">Transactions</h2>
                    {role === 'admin' && (
                        <button
                            onClick={() => setShowAddForm(!showAddForm)}
                            className="px-4 py-2 bg-linear-to-r from-purple-600 to-indigo-600 text-white rounded-lg font-semibold hover:shadow-lg transition-shadow"
                        >
                            {showAddForm ? 'Cancel' : '+ Add Transaction'}
                        </button>
                    )}
                </div>

                {/* Add Transaction Form */}
                {role === 'admin' && showAddForm && (
                    <div className="mb-6 p-6 bg-gray-50 border-2 border-gray-200 rounded-xl">
                        <form onSubmit={handleAddTransaction}>
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
                                <input
                                    type="date"
                                    value={formData.date}
                                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                    className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
                                    required
                                />
                                <input
                                    type="number"
                                    placeholder="Amount"
                                    value={formData.amount}
                                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                    className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
                                    required
                                    step="0.01"
                                />
                                <select
                                    value={formData.type}
                                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                    className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 bg-white"
                                >
                                    <option value="expense">Expense</option>
                                    <option value="income">Income</option>
                                </select>
                                <select
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                    className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 bg-white"
                                >
                                    <option value="Groceries">Groceries</option>
                                    <option value="Rent">Rent</option>
                                    <option value="Utilities">Utilities</option>
                                    <option value="Entertainment">Entertainment</option>
                                    <option value="Dining">Dining</option>
                                    <option value="Salary">Salary</option>
                                    <option value="Freelance">Freelance</option>
                                </select>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <input
                                    type="text"
                                    placeholder="Description"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
                                    required
                                />
                                <button type="submit" className="px-4 py-2 bg-green-500 text-white rounded-lg font-semibold hover:bg-green-600 transition-colors">
                                    Save Transaction
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Filters and Search */}
                <div className="flex flex-col md:flex-row gap-4 mb-6">
                    <input
                        type="text"
                        placeholder="Search transactions..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
                    />
                    <select
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 bg-white"
                    >
                        <option value="all">All Types</option>
                        <option value="income">Income</option>
                        <option value="expense">Expense</option>
                    </select>
                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 bg-white"
                    >
                        <option value="date">Sort by Date</option>
                        <option value="amount">Sort by Amount</option>
                        <option value="category">Sort by Category</option>
                    </select>
                </div>

                {/* Transactions List */}
                {filteredTransactions.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b-2 border-gray-200 bg-gray-50">
                                    <th className="px-4 py-3 text-left font-bold text-gray-700">Date</th>
                                    <th className="px-4 py-3 text-left font-bold text-gray-700">Description</th>
                                    <th className="px-4 py-3 text-left font-bold text-gray-700">Category</th>
                                    <th className="px-4 py-3 text-left font-bold text-gray-700">Type</th>
                                    <th className="px-4 py-3 text-left font-bold text-gray-700">Amount</th>
                                    {role === 'admin' && <th className="px-4 py-3 text-left font-bold text-gray-700">Action</th>}
                                </tr>
                            </thead>
                            <tbody>
                                {filteredTransactions.map((transaction) => (
                                    <tr key={transaction.id} className="border-b border-gray-200 hover:bg-gray-50 transition-colors">
                                        <td className="px-4 py-3 text-gray-700">{new Date(transaction.date).toLocaleDateString()}</td>
                                        <td className="px-4 py-3 text-gray-800 font-medium">{transaction.description}</td>
                                        <td className="px-4 py-3">
                                            <span
                                                className="px-3 py-1 rounded-full text-xs font-semibold"
                                                style={{
                                                    backgroundColor: (categoryColors[transaction.category] || '#6b7280') + '20',
                                                    color: categoryColors[transaction.category] || '#6b7280'
                                                }}
                                            >
                                                {transaction.category}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${transaction.type === 'income' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                {transaction.type === 'income' ? '+ Income' : '- Expense'}
                                            </span>
                                        </td>
                                        <td className={`px-4 py-3 font-bold ${transaction.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                                            {transaction.type === 'income' ? '+' : '-'}${transaction.amount.toFixed(2)}
                                        </td>
                                        {role === 'admin' && (
                                            <td className="px-4 py-3">
                                                <button
                                                    onClick={() => handleDeleteTransaction(transaction.id)}
                                                    className="px-3 py-1 text-red-600 hover:bg-red-50 rounded-lg transition-colors text-sm font-semibold"
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="text-center py-12 text-gray-400">
                        <p className="text-lg">No transactions found</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Pagecontent;