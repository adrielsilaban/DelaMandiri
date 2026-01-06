import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Printer, Save, Users, Package, FileText, Download, Search, Edit, X, Home, BarChart3, TrendingUp, DollarSign, Lock } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function DelamandiriERP() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  
  // Modal states
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [showProductModal, setShowProductModal] = useState(false);
  const [showOwnerLoginModal, setShowOwnerLoginModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isOwnerLoggedIn, setIsOwnerLoggedIn] = useState(false);
  const [ownerPassword, setOwnerPassword] = useState('');

  // Form states
  const [customerForm, setCustomerForm] = useState({ name: '', address: '', phone: '', email: '' });
  const [productForm, setProductForm] = useState({ name: '', unit: '', price: '', stock: '', category: '' });

  // Invoice form
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [items, setItems] = useState([{ qty: '', unit: '', name: '', price: '', total: '' }]);
  const [searchTerm, setSearchTerm] = useState('');

  // Recap states
  const [recapPeriod, setRecapPeriod] = useState('daily');
  const [recapDate, setRecapDate] = useState(new Date().toISOString().split('T')[0]);

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

  // Load data from storage
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [custResult, prodResult, invResult] = await Promise.all([
        window.storage.get('customers').catch(() => null),
        window.storage.get('products').catch(() => null),
        window.storage.get('invoices').catch(() => null)
      ]);

      if (custResult?.value) setCustomers(JSON.parse(custResult.value));
      if (prodResult?.value) setProducts(JSON.parse(prodResult.value));
      if (invResult?.value) setInvoices(JSON.parse(invResult.value));
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const saveCustomers = async (data) => {
    try {
      await window.storage.set('customers', JSON.stringify(data));
      setCustomers(data);
    } catch (error) {
      console.error('Error saving customers:', error);
      alert('Gagal menyimpan data pelanggan');
    }
  };

  const saveProducts = async (data) => {
    try {
      await window.storage.set('products', JSON.stringify(data));
      setProducts(data);
    } catch (error) {
      console.error('Error saving products:', error);
      alert('Gagal menyimpan data produk');
    }
  };

  const saveInvoices = async (data) => {
    try {
      await window.storage.set('invoices', JSON.stringify(data));
      setInvoices(data);
    } catch (error) {
      console.error('Error saving invoices:', error);
      alert('Gagal menyimpan data invoice');
    }
  };

  // Analytics functions
  const getDailyRevenue = () => {
    const today = new Date();
    const last7Days = [];
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      const dayRevenue = invoices
        .filter(inv => inv.date === dateStr)
        .reduce((sum, inv) => sum + inv.total, 0);
      
      last7Days.push({
        date: date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' }),
        revenue: dayRevenue
      });
    }
    
    return last7Days;
  };

  const getProductSales = () => {
    const productSales = {};
    
    invoices.forEach(invoice => {
      invoice.items.forEach(item => {
        if (productSales[item.name]) {
          productSales[item.name] += parseFloat(item.qty) || 0;
        } else {
          productSales[item.name] = parseFloat(item.qty) || 0;
        }
      });
    });
    
    return Object.entries(productSales)
      .map(([name, qty]) => ({ name, qty }))
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 10);
  };

  const getRevenueByProduct = () => {
    const productRevenue = {};
    
    invoices.forEach(invoice => {
      invoice.items.forEach(item => {
        if (productRevenue[item.name]) {
          productRevenue[item.name] += parseFloat(item.total) || 0;
        } else {
          productRevenue[item.name] = parseFloat(item.total) || 0;
        }
      });
    });
    
    return Object.entries(productRevenue)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  };

  const getRecapData = () => {
    const today = new Date(recapDate);
    let filteredInvoices = [];

    if (recapPeriod === 'daily') {
      filteredInvoices = invoices.filter(inv => inv.date === recapDate);
    } else if (recapPeriod === 'weekly') {
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - today.getDay());
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      
      filteredInvoices = invoices.filter(inv => {
        const invDate = new Date(inv.date);
        return invDate >= weekStart && invDate <= weekEnd;
      });
    } else if (recapPeriod === 'monthly') {
      filteredInvoices = invoices.filter(inv => {
        const invDate = new Date(inv.date);
        return invDate.getMonth() === today.getMonth() && 
               invDate.getFullYear() === today.getFullYear();
      });
    } else if (recapPeriod === 'yearly') {
      filteredInvoices = invoices.filter(inv => {
        const invDate = new Date(inv.date);
        return invDate.getFullYear() === today.getFullYear();
      });
    }

    const totalRevenue = filteredInvoices.reduce((sum, inv) => sum + inv.total, 0);
    const totalTransactions = filteredInvoices.length;

    const productMovement = {};
    filteredInvoices.forEach(invoice => {
      invoice.items.forEach(item => {
        if (productMovement[item.name]) {
          productMovement[item.name].qty += parseFloat(item.qty) || 0;
          productMovement[item.name].revenue += parseFloat(item.total) || 0;
        } else {
          productMovement[item.name] = {
            qty: parseFloat(item.qty) || 0,
            revenue: parseFloat(item.total) || 0
          };
        }
      });
    });

    return {
      totalRevenue,
      totalTransactions,
      productMovement: Object.entries(productMovement).map(([name, data]) => ({
        name,
        qty: data.qty,
        revenue: data.revenue
      })).sort((a, b) => b.revenue - a.revenue)
    };
  };

  const getOwnerDashboardData = () => {
    const allProductMovement = {};
    const dailyRevenue = {};
    const customerTransactions = {};

    invoices.forEach(invoice => {
      // Product movement
      invoice.items.forEach(item => {
        if (allProductMovement[item.name]) {
          allProductMovement[item.name].qty += parseFloat(item.qty) || 0;
          allProductMovement[item.name].revenue += parseFloat(item.total) || 0;
          allProductMovement[item.name].transactions += 1;
        } else {
          allProductMovement[item.name] = {
            qty: parseFloat(item.qty) || 0,
            revenue: parseFloat(item.total) || 0,
            transactions: 1
          };
        }
      });

      // Daily revenue
      if (dailyRevenue[invoice.date]) {
        dailyRevenue[invoice.date] += invoice.total;
      } else {
        dailyRevenue[invoice.date] = invoice.total;
      }

      // Customer transactions
      if (customerTransactions[invoice.customer.name]) {
        customerTransactions[invoice.customer.name].total += invoice.total;
        customerTransactions[invoice.customer.name].count += 1;
      } else {
        customerTransactions[invoice.customer.name] = {
          total: invoice.total,
          count: 1
        };
      }
    });

    const totalRevenue = invoices.reduce((sum, inv) => sum + inv.total, 0);
    const averageTransaction = invoices.length > 0 ? totalRevenue / invoices.length : 0;

    return {
      totalRevenue,
      averageTransaction,
      productMovement: Object.entries(allProductMovement).map(([name, data]) => ({
        name,
        ...data
      })).sort((a, b) => b.revenue - a.revenue),
      dailyRevenue: Object.entries(dailyRevenue)
        .map(([date, revenue]) => ({ date, revenue }))
        .sort((a, b) => new Date(a.date) - new Date(b.date)),
      topCustomers: Object.entries(customerTransactions)
        .map(([name, data]) => ({ name, ...data }))
        .sort((a, b) => b.total - a.total)
        .slice(0, 10)
    };
  };

  // Customer functions
  const handleSaveCustomer = () => {
    if (!customerForm.name || !customerForm.address) {
      alert('Nama dan alamat harus diisi!');
      return;
    }

    if (editingCustomer !== null) {
      const updated = [...customers];
      updated[editingCustomer] = { ...customerForm, id: customers[editingCustomer].id };
      saveCustomers(updated);
    } else {
      saveCustomers([...customers, { ...customerForm, id: Date.now() }]);
    }
    
    setShowCustomerModal(false);
    setCustomerForm({ name: '', address: '', phone: '', email: '' });
    setEditingCustomer(null);
  };

  const handleDeleteCustomer = (index) => {
    if (confirm('Hapus pelanggan ini?')) {
      saveCustomers(customers.filter((_, i) => i !== index));
    }
  };

  // Product functions
  const handleSaveProduct = () => {
    if (!productForm.name || !productForm.price) {
      alert('Nama produk dan harga harus diisi!');
      return;
    }

    if (editingProduct !== null) {
      const updated = [...products];
      updated[editingProduct] = { ...productForm, id: products[editingProduct].id };
      saveProducts(updated);
    } else {
      saveProducts([...products, { ...productForm, id: Date.now() }]);
    }
    
    setShowProductModal(false);
    setProductForm({ name: '', unit: '', price: '', stock: '', category: '' });
    setEditingProduct(null);
  };

  const handleDeleteProduct = (index) => {
    if (confirm('Hapus produk ini?')) {
      saveProducts(products.filter((_, i) => i !== index));
    }
  };

  // Invoice functions
  const addItem = () => {
    setItems([...items, { qty: '', unit: '', name: '', price: '', total: '' }]);
  };

  const removeItem = (index) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const updateItem = (index, field, value) => {
    const newItems = [...items];
    newItems[index][field] = value;

    if (field === 'qty' || field === 'price') {
      const qty = parseFloat(newItems[index].qty) || 0;
      const price = parseFloat(newItems[index].price) || 0;
      newItems[index].total = (qty * price).toFixed(0);
    }

    setItems(newItems);
  };

  const selectProduct = (index, product) => {
    const newItems = [...items];
    newItems[index].name = product.name;
    newItems[index].unit = product.unit;
    newItems[index].price = product.price;
    setItems(newItems);
  };

  const calculateGrandTotal = () => {
    return items.reduce((sum, item) => sum + (parseFloat(item.total) || 0), 0);
  };

  const formatCurrency = (num) => {
    return new Intl.NumberFormat('id-ID').format(num);
  };

  const handleSaveInvoice = () => {
    if (!invoiceNumber || !selectedCustomer) {
      alert('Nomor faktur dan pelanggan harus diisi!');
      return;
    }

    const customer = customers.find(c => c.id === parseInt(selectedCustomer));
    const invoice = {
      id: Date.now(),
      invoiceNumber,
      date,
      customer,
      items: items.filter(item => item.name),
      total: calculateGrandTotal(),
      createdAt: new Date().toISOString()
    };

    saveInvoices([invoice, ...invoices]);
    alert('Invoice berhasil disimpan!');
    
    // Reset form
    setInvoiceNumber('');
    setSelectedCustomer('');
    setItems([{ qty: '', unit: '', name: '', price: '', total: '' }]);
  };

  const handlePrint = () => {
    window.print();
  };

  const exportToPDF = () => {
    alert('Fitur export PDF akan menggunakan fungsi print browser. Klik OK lalu pilih "Save as PDF" di dialog print.');
    handlePrint();
  };

  const viewInvoice = (invoice) => {
    setSelectedInvoice(invoice);
    setCurrentPage('view-invoice');
  };

  const handleOwnerLogin = () => {
    if (ownerPassword === 'owner123') {
      setIsOwnerLoggedIn(true);
      setShowOwnerLoginModal(false);
      setCurrentPage('owner');
      setOwnerPassword('');
    } else {
      alert('Password salah!');
    }
  };

  const filteredInvoices = invoices.filter(inv => 
    inv.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inv.customer.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Dashboard
  const DashboardPage = () => {
    const dailyRevenueData = getDailyRevenue();
    const productSalesData = getProductSales();
    const revenueByProductData = getRevenueByProduct();
    const todayRevenue = dailyRevenueData[dailyRevenueData.length - 1]?.revenue || 0;

    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold text-blue-600 mb-6">Dashboard</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-blue-500 text-white p-6 rounded-lg shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-80">Total Pelanggan</p>
                <p className="text-4xl font-bold mt-2">{customers.length}</p>
              </div>
              <Users size={48} className="opacity-80" />
            </div>
          </div>

          <div className="bg-green-500 text-white p-6 rounded-lg shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-80">Total Produk</p>
                <p className="text-4xl font-bold mt-2">{products.length}</p>
              </div>
              <Package size={48} className="opacity-80" />
            </div>
          </div>

          <div className="bg-purple-500 text-white p-6 rounded-lg shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-80">Total Invoice</p>
                <p className="text-4xl font-bold mt-2">{invoices.length}</p>
              </div>
              <FileText size={48} className="opacity-80" />
            </div>
          </div>

          <div className="bg-orange-500 text-white p-6 rounded-lg shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-80">Pemasukan Hari Ini</p>
                <p className="text-2xl font-bold mt-2">Rp {formatCurrency(todayRevenue)}</p>
              </div>
              <DollarSign size={48} className="opacity-80" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Daily Revenue Chart */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-bold mb-4">Pemasukan 7 Hari Terakhir</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={dailyRevenueData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip formatter={(value) => `Rp ${formatCurrency(value)}`} />
                <Legend />
                <Line type="monotone" dataKey="revenue" name="Pemasukan" stroke="#3B82F6" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Product Sales Chart */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-bold mb-4">Penjualan Per Item (Top 10)</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={productSalesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="qty" name="Jumlah Terjual" fill="#10B981" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Revenue by Product Pie Chart */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-bold mb-4">Pendapatan Per Produk</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={revenueByProductData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.name}: ${formatCurrency(entry.value)}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {revenueByProductData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `Rp ${formatCurrency(value)}`} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Recent Invoices */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-bold mb-4">Invoice Terbaru</h2>
            {invoices.slice(0, 5).map(inv => (
              <div key={inv.id} className="flex justify-between items-center py-3 border-b">
                <div>
                  <p className="font-semibold">{inv.invoiceNumber}</p>
                  <p className="text-sm text-gray-600">{inv.customer.name}</p>
                  <p className="text-xs text-gray-400">{new Date(inv.date).toLocaleDateString('id-ID')}</p>
                </div>
                <p className="font-bold text-blue-600">Rp {formatCurrency(inv.total)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  // Recap Page
  const RecapPage = () => {
    const recapData = getRecapData();

    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold text-blue-600 mb-6">Rekap Penjualan</h1>

        <div className="bg-white p-6 rounded-lg shadow mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Periode</label>
              <select
                value={recapPeriod}
                onChange={(e) => setRecapPeriod(e.target.value)}
                className="w-full border rounded px-3 py-2"
              >
                <option value="daily">Harian</option>
                <option value="weekly">Mingguan</option>
                <option value="monthly">Bulanan</option>
                <option value="yearly">Tahunan</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Tanggal</label>
              <input
                type="date"
                value={recapDate}
                onChange={(e) => setRecapDate(e.target.value)}
                className="w-full border rounded px-3 py-2"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="bg-green-500 text-white p-6 rounded-lg shadow-lg">
            <p className="text-sm opacity-80">Total Pemasukan</p>
            <p className="text-3xl font-bold mt-2">Rp {formatCurrency(recapData.totalRevenue)}</p>
          </div>
          <div className="bg-blue-500 text-white p-6 rounded-lg shadow-lg">
            <p className="text-sm opacity-80">Total Transaksi</p>
            <p className="text-3xl font-bold mt-2">{recapData.totalTransactions}</p>
          </div>
          <div className="bg-purple-500 text-white p-6 rounded-lg shadow-lg">
            <p className="text-sm opacity-80">Rata-rata per Transaksi</p>
            <p className="text-3xl font-bold mt-2">
              Rp {formatCurrency(recapData.totalTransactions > 0 ? recapData.totalRevenue / recapData.totalTransactions : 0)}
            </p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-bold mb-4">Pergerakan Produk</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-3 text-left">Nama Produk</th>
                  <th className="p-3 text-right">Jumlah Terjual</th>
                  <th className="p-3 text-right">Total Pendapatan</th>
                </tr>
              </thead>
              <tbody>
                {recapData.productMovement.map((item, index) => (
                  <tr key={index} className="border-b hover:bg-gray-50">
                    <td className="p-3">{item.name}</td>
                    <td className="p-3 text-right">{item.qty}</td>
                    <td className="p-3 text-right font-semibold text-green-600">
                      Rp {formatCurrency(item.revenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  // Owner Dashboard
  const OwnerDashboardPage = () => {
    const ownerData = getOwnerDashboardData();

    return (
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-blue-600">Dashboard Owner</h1>
          <button
            onClick={() => {
              setIsOwnerLoggedIn(false);
              setCurrentPage('dashboard');
            }}
            className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
          >
            Logout
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-6 rounded-lg shadow-lg">
            <p className="text-sm opacity-80">Total Pendapatan</p>
            <p className="text-3xl font-bold mt-2">Rp {formatCurrency(ownerData.totalRevenue)}</p>
          </div>
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-lg shadow-lg">
            <p className="text-sm opacity-80">Total Transaksi</p>
            <p className="text-3xl font-bold mt-2">{invoices.length}</p>
          </div>
          <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white p-6 rounded-lg shadow-lg">
            <p className="text-sm opacity-80">Rata-rata Transaksi</p>
            <p className="text-3xl font-bold mt-2">Rp {formatCurrency(ownerData.averageTransaction)}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Money Movement */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <TrendingUp className="text-green-600" />
              Money Movement (Harian)
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={ownerData.dailyRevenue}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip formatter={(value) => `Rp ${formatCurrency(value)}`} />
                <Legend />
                <Line type="monotone" dataKey="revenue" name="Pendapatan" stroke="#10B981" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Top Customers */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-bold mb-4">Top 10 Pelanggan</h2>
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {ownerData.topCustomers.map((customer, index) => (
                <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                  <div>
                    <p className="font-semibold">{customer.name}</p>
                    <p className="text-sm text-gray-600">{customer.count} transaksi</p>
                  </div>
                  <p className="font-bold text-green-600">Rp {formatCurrency(customer.total)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Product Movement Detail */}
        <div className="bg-white p-6 rounded-lg shadow mb-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Package className="text-blue-600" />
            Product Movement (All Time)
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-3 text-left">Ranking</th>
                  <th className="p-3 text-left">Nama Produk</th>
                  <th className="p-3 text-right">Qty Terjual</th>
                  <th className="p-3 text-right">Total Transaksi</th>
                  <th className="p-3 text-right">Total Revenue</th>
                </tr>
              </thead>
              <tbody>
                {ownerData.productMovement.map((product, index) => (
                  <tr key={index} className="border-b hover:bg-gray-50">
                    <td className="p-3">
                      <span className={`inline-block px-3 py-1 rounded-full text-white font-bold ${
                        index === 0 ? 'bg-yellow-500' : 
                        index === 1 ? 'bg-gray-400' : 
                        index === 2 ? 'bg-orange-600' : 'bg-gray-300'
                      }`}>
                        #{index + 1}
                      </span>
                    </td>
                    <td className="p-3 font-medium">{product.name}</td>
                    <td className="p-3 text-right">{product.qty}</td>
                    <td className="p-3 text-right">{product.transactions}</td>
                    <td className="p-3 text-right font-bold text-green-600">
                      Rp {formatCurrency(product.revenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* All Transactions */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-bold mb-4">Semua Transaksi</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-3 text-left">No. Faktur</th>
                  <th className="p-3 text-left">Tanggal</th>
                  <th className="p-3 text-left">Pelanggan</th>
                  <th className="p-3 text-left">Items</th>
                  <th className="p-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((invoice) => (
                  <tr key={invoice.id} className="border-b hover:bg-gray-50">
                    <td className="p-3 font-medium">{invoice.invoiceNumber}</td>
                    <td className="p-3">{new Date(invoice.date).toLocaleDateString('id-ID')}</td>
                    <td className="p-3">{invoice.customer.name}</td>
                    <td className="p-3">
                      <div className="text-sm">
                        {invoice.items.map((item, idx) => (
                          <div key={idx} className="text-gray-600">
                            {item.name} ({item.qty} {item.unit})
                          </div>
                        ))}
                      </div>
                    </td>
                    <td className="p-3 text-right font-bold text-green-600">
                      Rp {formatCurrency(invoice.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  // Customers Page
  const CustomersPage = () => (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-blue-600">Data Pelanggan</h1>
        <button
          onClick={() => {
            setShowCustomerModal(true);
            setEditingCustomer(null);
            setCustomerForm({ name: '', address: '', phone: '', email: '' });
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700"
        >
          <Plus size={20} />
          Tambah Pelanggan
        </button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-4 text-left">Nama</th>
              <th className="p-4 text-left">Alamat</th>
              <th className="p-4 text-left">Telepon</th>
              <th className="p-4 text-left">Email</th>
              <th className="p-4 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((customer, index) => (
              <tr key={customer.id} className="border-b hover:bg-gray-50">
                <td className="p-4">{customer.name}</td>
                <td className="p-4">{customer.address}</td>
                <td className="p-4">{customer.phone}</td>
                <td className="p-4">{customer.email}</td>
                <td className="p-4">
                  <div className="flex justify-center gap-2">
                    <button
                      onClick={() => {
                        setEditingCustomer(index);
                        setCustomerForm(customer);
                        setShowCustomerModal(true);
                      }}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <Edit size={18} />
                    </button>
                    <button
                      onClick={() => handleDeleteCustomer(index)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  // Products Page
  const ProductsPage = () => (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-blue-600">Data Produk</h1>
        <button
          onClick={() => {
            setShowProductModal(true);
            setEditingProduct(null);
            setProductForm({ name: '', unit: '', price: '', stock: '', category: '' });
          }}
          className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-green-700"
        >
          <Plus size={20} />
          Tambah Produk
        </button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-4 text-left">Nama Produk</th>
              <th className="p-4 text-left">Kategori</th>
              <th className="p-4 text-left">Satuan</th>
              <th className="p-4 text-right">Harga</th>
              <th className="p-4 text-right">Stok</th>
              <th className="p-4 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product, index) => (
              <tr key={product.id} className="border-b hover:bg-gray-50">
                <td className="p-4">{product.name}</td>
                <td className="p-4">{product.category}</td>
                <td className="p-4">{product.unit}</td>
                <td className="p-4 text-right">Rp {formatCurrency(product.price)}</td>
                <td className="p-4 text-right">{product.stock}</td>
                <td className="p-4">
                  <div className="flex justify-center gap-2">
                    <button
                      onClick={() => {
                        setEditingProduct(index);
                        setProductForm(product);
                        setShowProductModal(true);
                      }}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <Edit size={18} />
                    </button>
                    <button
                      onClick={() => handleDeleteProduct(index)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  // Create Invoice Page
  const CreateInvoicePage = () => (
    <div className="p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-blue-600">Buat Invoice Baru</h1>
          <div className="flex gap-2">
            <button
              onClick={handleSaveInvoice}
              className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-green-700"
            >
              <Save size={20} />
              Simpan
            </button>
            <button
              onClick={handlePrint}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700"
            >
              <Printer size={20} />
              Cetak
            </button>
          </div>
        </div>

        <div className="bg-white p-8 shadow-lg" id="invoice">
          {/* Header */}
          <div className="border-4 border-blue-600 p-6 mb-6">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-4xl font-bold text-blue-600 mb-2">DELA MANDIRI</h1>
                <p className="text-sm">SEDIA : DAKRON & KAIN CUSHION</p>
                <p className="text-sm">Jl. Manao No. 24 A Blok Gabugan Tegal Wangi</p>
                <p className="text-sm">HP : 081 222 038 44</p>
              </div>
              <div className="text-right border-2 border-black p-3">
                <p className="text-sm mb-1">Tegal Wangi, 
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="border-b border-dotted border-gray-400 ml-2 print:border-none"
                  />
                </p>
                <p className="font-bold mt-2">KEPADA YTH.</p>
                <select
                  value={selectedCustomer}
                  onChange={(e) => setSelectedCustomer(e.target.value)}
                  className="border-b border-gray-300 w-full mb-2 print:border-dotted"
                >
                  <option value="">Pilih Pelanggan</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <p className="text-sm">DI</p>
                <p className="border-b border-dotted border-gray-400 min-h-6">
                  {customers.find(c => c.id === parseInt(selectedCustomer))?.address}
                </p>
              </div>
            </div>

            <div className="mt-4">
              <p className="inline-block">
                FAKTUR PENJUALAN No. 
                <input
                  type="text"
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e.target.value)}
                  placeholder="/DLMI......../2"
                  className="border-b border-dotted border-gray-400 mx-2 w-40"
                />
              </p>
              <div className="inline-block ml-8 border border-black px-3 py-1">
                <span>Jatuh Tempo</span>
                <span className="ml-4">1 (Satu) Bulan</span>
              </div>
            </div>
          </div>

          {/* Table */}
          <table className="w-full border-2 border-black mb-6">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-black p-2 w-12">No.</th>
                <th className="border border-black p-2 w-20">Banyaknya</th>
                <th className="border border-black p-2 w-20">Satuan</th>
                <th className="border border-black p-2">NAMA BARANG</th>
                <th className="border border-black p-2 w-32">Harga @ Rp</th>
                <th className="border border-black p-2 w-32">Jumlah Rp.</th>
                <th className="border border-black p-2 w-12 print:hidden">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => (
                <tr key={index}>
                  <td className="border border-black p-2 text-center">{index + 1}</td>
                  <td className="border border-black p-2">
                    <input
                      type="number"
                      value={item.qty}
                      onChange={(e) => updateItem(index, 'qty', e.target.value)}
                      className="w-full text-center"
                      placeholder="0"
                    />
                  </td>
                  <td className="border border-black p-2">
                    <input
                      type="text"
                      value={item.unit}
                      onChange={(e) => updateItem(index, 'unit', e.target.value)}
                      className="w-full text-center"
                      placeholder="pcs"
                    />
                  </td>
                  <td className="border border-black p-2">
                    <select
                      value={item.name}
                      onChange={(e) => {
                        const prod = products.find(p => p.name === e.target.value);
                        if (prod) selectProduct(index, prod);
                        else updateItem(index, 'name', e.target.value);
                      }}
                      className="w-full"
                    >
                      <option value="">Pilih/ketik produk</option>
                      {products.map(p => (
                        <option key={p.id} value={p.name}>{p.name}</option>
                      ))}
                    </select>
                  </td>
                  <td className="border border-black p-2">
                    <input
                      type="number"
                      value={item.price}
                      onChange={(e) => updateItem(index, 'price', e.target.value)}
                      className="w-full text-right"
                      placeholder="0"
                    />
                  </td>
                  <td className="border border-black p-2 text-right">
                    {item.total ? formatCurrency(item.total) : ''}
                  </td>
                  <td className="border border-black p-2 text-center print:hidden">
                    <button
                      onClick={() => removeItem(index)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan="5" className="border border-black p-2 text-right font-bold">
                  Total Rp.
                </td>
                <td className="border border-black p-2 text-right font-bold">
                  {formatCurrency(calculateGrandTotal())}
                </td>
                <td className="border border-black print:hidden"></td>
              </tr>
            </tfoot>
          </table>

          <div className="mb-6 print:hidden">
            <button
              onClick={addItem}
              className="bg-green-600 text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-green-700"
            >
              <Plus size={18} />
              Tambah Barang
            </button>
          </div>

          {/* Footer */}
          <div className="flex justify-between items-end">
            <div className="border border-black p-3">
              <p className="text-xs font-bold mb-1">PERHATIAN :</p>
              <p className="text-xs">Barang yang sudah dibeli tidak</p>
              <p className="text-xs">dapat dikembalikan / ditukar</p>
            </div>
            <div className="text-center">
              <p className="mb-1">Terbilang :</p>
              <div className="border-b-2 border-black w-96 mb-12"></div>
              <p className="text-sm mb-1">Hormat Kami,</p>
              <p className="mb-16">Penerima,</p>
              <p className="font-bold">CHRISTO L. SILABAN</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Invoice History Page
  const InvoiceHistoryPage = () => (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-blue-600 mb-6">Riwayat Invoice</h1>
      
      <div className="mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-3 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Cari nomor faktur atau nama pelanggan..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border rounded-lg"
          />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-4 text-left">No. Faktur</th>
              <th className="p-4 text-left">Tanggal</th>
              <th className="p-4 text-left">Pelanggan</th>
              <th className="p-4 text-right">Total</th>
              <th className="p-4 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filteredInvoices.map(invoice => (
              <tr key={invoice.id} className="border-b hover:bg-gray-50">
                <td className="p-4">{invoice.invoiceNumber}</td>
                <td className="p-4">{new Date(invoice.date).toLocaleDateString('id-ID')}</td>
                <td className="p-4">{invoice.customer.name}</td>
                <td className="p-4 text-right font-bold">Rp {formatCurrency(invoice.total)}</td>
                <td className="p-4">
                  <div className="flex justify-center gap-2">
                    <button
                      onClick={() => viewInvoice(invoice)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <FileText size={18} />
                    </button>
                    <button
                      onClick={() => {
                        setSelectedInvoice(invoice);
                        setTimeout(handlePrint, 100);
                      }}
                      className="text-green-600 hover:text-green-800"
                    >
                      <Printer size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  // View Invoice Page
  const ViewInvoicePage = () => {
    if (!selectedInvoice) return null;
    
    return (
      <div className="p-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-between items-center mb-6">
            <button
              onClick={() => setCurrentPage('history')}
              className="text-blue-600 hover:text-blue-800 flex items-center gap-2"
            >
              ← Kembali
            </button>
            <div className="flex gap-2">
              <button
                onClick={handlePrint}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700"
              >
                <Printer size={20} />
                Cetak
              </button>
              <button
                onClick={exportToPDF}
                className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-green-700"
              >
                <Download size={20} />
                Export PDF
              </button>
            </div>
          </div>

          <div className="bg-white p-8 shadow-lg" id="invoice">
            <div className="border-4 border-blue-600 p-6 mb-6">
              <div className="flex justify-between items-start">
                <div>
                  <h1 className="text-4xl font-bold text-blue-600 mb-2">DELA MANDIRI</h1>
                  <p className="text-sm">SEDIA : DAKRON & KAIN CUSHION</p>
                  <p className="text-sm">Jl. Manao No. 24 A Blok Gabugan Tegal Wangi</p>
                  <p className="text-sm">HP : 081 222 038 44</p>
                </div>
                <div className="text-right border-2 border-black p-3">
                  <p className="text-sm mb-1">Tegal Wangi, {new Date(selectedInvoice.date).toLocaleDateString('id-ID')}</p>
                  <p className="font-bold mt-2">KEPADA YTH.</p>
                  <p className="font-semibold">{selectedInvoice.customer.name}</p>
                  <p className="text-sm">DI</p>
                  <p>{selectedInvoice.customer.address}</p>
                </div>
              </div>

              <div className="mt-4">
                <p className="inline-block">
                  FAKTUR PENJUALAN No. {selectedInvoice.invoiceNumber}
                </p>
                <div className="inline-block ml-8 border border-black px-3 py-1">
                  <span>Jatuh Tempo</span>
                  <span className="ml-4">1 (Satu) Bulan</span>
                </div>
              </div>
            </div>

            <table className="w-full border-2 border-black mb-6">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border border-black p-2 w-12">No.</th>
                  <th className="border border-black p-2 w-20">Banyaknya</th>
                  <th className="border border-black p-2 w-20">Satuan</th>
                  <th className="border border-black p-2">NAMA BARANG</th>
                  <th className="border border-black p-2 w-32">Harga @ Rp</th>
                  <th className="border border-black p-2 w-32">Jumlah Rp.</th>
                </tr>
              </thead>
              <tbody>
                {selectedInvoice.items.map((item, index) => (
                  <tr key={index}>
                    <td className="border border-black p-2 text-center">{index + 1}</td>
                    <td className="border border-black p-2 text-center">{item.qty}</td>
                    <td className="border border-black p-2 text-center">{item.unit}</td>
                    <td className="border border-black p-2">{item.name}</td>
                    <td className="border border-black p-2 text-right">{formatCurrency(item.price)}</td>
                    <td className="border border-black p-2 text-right">{formatCurrency(item.total)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan="5" className="border border-black p-2 text-right font-bold">
                    Total Rp.
                  </td>
                  <td className="border border-black p-2 text-right font-bold">
                    {formatCurrency(selectedInvoice.total)}
                  </td>
                </tr>
              </tfoot>
            </table>

            <div className="flex justify-between items-end">
              <div className="border border-black p-3">
                <p className="text-xs font-bold mb-1">PERHATIAN :</p>
                <p className="text-xs">Barang yang sudah dibeli tidak</p>
                <p className="text-xs">dapat dikembalikan / ditukar</p>
              </div>
              <div className="text-center">
                <p className="mb-1">Terbilang :</p>
                <div className="border-b-2 border-black w-96 mb-12"></div>
                <p className="text-sm mb-1">Hormat Kami,</p>
                <p className="mb-16">Penerima,</p>
                <p className="font-bold">CHRISTO L. SILABAN</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Modals
  const CustomerModal = () => (
    <div className={`fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 ${showCustomerModal ? '' : 'hidden'}`}>
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">{editingCustomer !== null ? 'Edit' : 'Tambah'} Pelanggan</h2>
          <button onClick={() => setShowCustomerModal(false)}>
            <X size={24} />
          </button>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Nama *</label>
            <input
              type="text"
              value={customerForm.name}
              onChange={(e) => setCustomerForm({...customerForm, name: e.target.value})}
              className="w-full border rounded px-3 py-2"
              placeholder="Nama pelanggan"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Alamat *</label>
            <textarea
              value={customerForm.address}
              onChange={(e) => setCustomerForm({...customerForm, address: e.target.value})}
              className="w-full border rounded px-3 py-2"
              placeholder="Alamat lengkap"
              rows="3"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Telepon</label>
            <input
              type="text"
              value={customerForm.phone}
              onChange={(e) => setCustomerForm({...customerForm, phone: e.target.value})}
              className="w-full border rounded px-3 py-2"
              placeholder="08xx xxxx xxxx"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              value={customerForm.email}
              onChange={(e) => setCustomerForm({...customerForm, email: e.target.value})}
              className="w-full border rounded px-3 py-2"
              placeholder="email@example.com"
            />
          </div>
        </div>
        
        <div className="flex gap-2 mt-6">
          <button
            onClick={handleSaveCustomer}
            className="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
          >
            Simpan
          </button>
          <button
            onClick={() => setShowCustomerModal(false)}
            className="flex-1 bg-gray-300 text-gray-700 py-2 rounded hover:bg-gray-400"
          >
            Batal
          </button>
        </div>
      </div>
    </div>
  );

  const ProductModal = () => (
    <div className={`fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 ${showProductModal ? '' : 'hidden'}`}>
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">{editingProduct !== null ? 'Edit' : 'Tambah'} Produk</h2>
          <button onClick={() => setShowProductModal(false)}>
            <X size={24} />
          </button>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Nama Produk *</label>
            <input
              type="text"
              value={productForm.name}
              onChange={(e) => setProductForm({...productForm, name: e.target.value})}
              className="w-full border rounded px-3 py-2"
              placeholder="Dakron Bubuk, Kain CP Putih, dll"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Kategori</label>
            <input
              type="text"
              value={productForm.category}
              onChange={(e) => setProductForm({...productForm, category: e.target.value})}
              className="w-full border rounded px-3 py-2"
              placeholder="Dakron, Kain, dll"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Satuan</label>
              <input
                type="text"
                value={productForm.unit}
                onChange={(e) => setProductForm({...productForm, unit: e.target.value})}
                className="w-full border rounded px-3 py-2"
                placeholder="pcs, kg, meter"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Stok</label>
              <input
                type="number"
                value={productForm.stock}
                onChange={(e) => setProductForm({...productForm, stock: e.target.value})}
                className="w-full border rounded px-3 py-2"
                placeholder="0"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Harga *</label>
            <input
              type="number"
              value={productForm.price}
              onChange={(e) => setProductForm({...productForm, price: e.target.value})}
              className="w-full border rounded px-3 py-2"
              placeholder="0"
            />
          </div>
        </div>
        
        <div className="flex gap-2 mt-6">
          <button
            onClick={handleSaveProduct}
            className="flex-1 bg-green-600 text-white py-2 rounded hover:bg-green-700"
          >
            Simpan
          </button>
          <button
            onClick={() => setShowProductModal(false)}
            className="flex-1 bg-gray-300 text-gray-700 py-2 rounded hover:bg-gray-400"
          >
            Batal
          </button>
        </div>
      </div>
    </div>
  );

  const OwnerLoginModal = () => (
    <div className={`fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 ${showOwnerLoginModal ? '' : 'hidden'}`}>
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Login Owner</h2>
          <button onClick={() => setShowOwnerLoginModal(false)}>
            <X size={24} />
          </button>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Password</label>
            <input
              type="password"
              value={ownerPassword}
              onChange={(e) => setOwnerPassword(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleOwnerLogin()}
              className="w-full border rounded px-3 py-2"
              placeholder="Masukkan password owner"
            />
            <p className="text-xs text-gray-500 mt-1">Default password: owner123</p>
          </div>
        </div>
        
        <div className="flex gap-2 mt-6">
          <button
            onClick={handleOwnerLogin}
            className="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
          >
            Login
          </button>
          <button
            onClick={() => setShowOwnerLoginModal(false)}
            className="flex-1 bg-gray-300 text-gray-700 py-2 rounded hover:bg-gray-400"
          >
            Batal
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="fixed left-0 top-0 h-full w-64 bg-blue-600 text-white print:hidden overflow-y-auto">
        <div className="p-6">
          <h1 className="text-2xl font-bold mb-8">DELA MANDIRI</h1>
          
          <nav className="space-y-2">
            <button
              onClick={() => setCurrentPage('dashboard')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-blue-700 ${currentPage === 'dashboard' ? 'bg-blue-700' : ''}`}
            >
              <Home size={20} />
              Dashboard
            </button>
            
            <button
              onClick={() => setCurrentPage('create-invoice')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-blue-700 ${currentPage === 'create-invoice' ? 'bg-blue-700' : ''}`}
            >
              <FileText size={20} />
              Buat Invoice
            </button>
            
            <button
              onClick={() => setCurrentPage('history')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-blue-700 ${currentPage === 'history' ? 'bg-blue-700' : ''}`}
            >
              <FileText size={20} />
              Riwayat Invoice
            </button>

            <button
              onClick={() => setCurrentPage('recap')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-blue-700 ${currentPage === 'recap' ? 'bg-blue-700' : ''}`}
            >
              <BarChart3 size={20} />
              Rekap Penjualan
            </button>
            
            <button
              onClick={() => setCurrentPage('customers')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-blue-700 ${currentPage === 'customers' ? 'bg-blue-700' : ''}`}
            >
              <Users size={20} />
              Data Pelanggan
            </button>
            
            <button
              onClick={() => setCurrentPage('products')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-blue-700 ${currentPage === 'products' ? 'bg-blue-700' : ''}`}
            >
              <Package size={20} />
              Data Produk
            </button>

            <div className="border-t border-blue-500 my-4"></div>

            <button
              onClick={() => {
                if (isOwnerLoggedIn) {
                  setCurrentPage('owner');
                } else {
                  setShowOwnerLoginModal(true);
                }
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-blue-700 ${currentPage === 'owner' ? 'bg-blue-700' : ''}`}
            >
              <Lock size={20} />
              Dashboard Owner
            </button>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="ml-64 print:ml-0">
        {currentPage === 'dashboard' && <DashboardPage />}
        {currentPage === 'customers' && <CustomersPage />}
        {currentPage === 'products' && <ProductsPage />}
        {currentPage === 'create-invoice' && <CreateInvoicePage />}
        {currentPage === 'history' && <InvoiceHistoryPage />}
        {currentPage === 'view-invoice' && <ViewInvoicePage />}
        {currentPage === 'recap' && <RecapPage />}
        {currentPage === 'owner' && isOwnerLoggedIn && <OwnerDashboardPage />}
      </div>

      {/* Modals */}
      <CustomerModal />
      <ProductModal />
      <OwnerLoginModal />

      {/* Print Styles */}
      <style>{`
        @media print {
          body {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
          .print\\:hidden {
            display: none !important;
          }
          .print\\:ml-0 {
            margin-left: 0 !important;
          }
          input, select, textarea {
            border: none !important;
            background: transparent;
          }
          @page {
            margin: 1cm;
          }
        }
      `}</style>
    </div>
  );
}