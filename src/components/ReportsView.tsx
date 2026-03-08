import React, { useState, useEffect } from 'react';
import {
  FileText,
  Download,
  Calendar,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  Clock,
  BarChart3,
  PieChart,
  Users,
  DollarSign,
  Loader2
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart as RechartsPieChart,
  Cell,
  Legend
} from 'recharts';
import { cn } from '../lib/utils';

export const ReportsView = () => {
  const [reportType, setReportType] = useState<'overview' | 'risk' | 'performance' | 'trends'>('overview');
  const [dateRange, setDateRange] = useState('30d');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch('/api/stats');
        const data = await res.json();
        setStats(data);
      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading || !stats) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="w-10 h-10 animate-spin text-brand-600" />
      </div>
    );
  }

  // Compute overview data from stats response directly
  const totalFarmers = stats.total || 0;
  const highRiskFarmers = stats.high || 0;
  const mediumRiskFarmers = stats.medium || 0;
  const lowRiskFarmers = stats.low || 0;

  const overviewData = {
    totalFarmers,
    activeLoans: totalFarmers, // All seeded farmers assumed to have loans
    totalLoanAmount: stats.total_loan_amount || 0,
    averageRiskScore: totalFarmers ? Math.round((highRiskFarmers * 80 + mediumRiskFarmers * 50 + lowRiskFarmers * 20) / totalFarmers) : 0,
    highRiskFarmers,
    interventionsThisMonth: 67, // placeholder
    notificationsSent: 134, // placeholder
    recoveryRate: 87.5 // placeholder
  };

  const riskDistributionData = [
    { name: 'Low Risk', value: lowRiskFarmers, color: '#10b981' },
    { name: 'Medium Risk', value: mediumRiskFarmers, color: '#f59e0b' },
    { name: 'High Risk', value: highRiskFarmers, color: '#ef4444' }
  ];

  const monthlyTrendsData = [
    { month: 'Jan', farmers: 210, loans: 168, risk: 38 },
    { month: 'Feb', farmers: 225, loans: 175, risk: 41 },
    { month: 'Mar', farmers: 235, loans: 182, risk: 39 },
    { month: 'Apr', farmers: 240, loans: 185, risk: 42 },
    { month: 'May', farmers: 245, loans: 189, risk: 42 }
  ];

  const cropPerformanceData = [
    { crop: 'Rice', farmers: 45, avgRisk: 35, loans: 1200000 },
    { crop: 'Wheat', farmers: 38, avgRisk: 28, loans: 980000 },
    { crop: 'Cotton', farmers: 52, avgRisk: 48, loans: 2100000 },
    { crop: 'Sugarcane', farmers: 29, avgRisk: 42, loans: 1800000 },
    { crop: 'Maize', farmers: 41, avgRisk: 38, loans: 950000 },
    { crop: 'Tomato', farmers: 40, avgRisk: 52, loans: 1200000 }
  ];

  const generateReport = async () => {
    setLoading(true);
    // Simulate report generation
    setTimeout(() => {
      setLoading(false);
      // In real app, this would trigger a download
      alert('Report generated successfully!');
    }, 2000);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-1000">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h2 className="text-4xl font-extrabold text-slate-900 tracking-tighter">Reports & Analytics</h2>
          <p className="text-slate-500 mt-1 font-medium">Comprehensive insights into portfolio performance and risk trends.</p>
        </div>
        <div className="flex items-center gap-4">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-4 py-2 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 outline-none"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="1y">Last year</option>
          </select>
          <button
            onClick={generateReport}
            disabled={loading}
            className="px-6 py-3 bg-brand-600 text-white rounded-xl font-extrabold hover:bg-brand-700 transition-all flex items-center gap-2 disabled:opacity-50"
          >
            {loading ? <Clock className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
            {loading ? 'Generating...' : 'Export Report'}
          </button>
        </div>
      </div>

      {/* Report Type Tabs */}
      <div className="flex border-b border-slate-200">
        {[
          { id: 'overview', label: 'Portfolio Overview', icon: BarChart3 },
          { id: 'risk', label: 'Risk Analysis', icon: AlertTriangle },
          { id: 'performance', label: 'Performance Metrics', icon: TrendingUp },
          { id: 'trends', label: 'Trend Analysis', icon: PieChart }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setReportType(tab.id as any)}
            className={cn(
              "flex items-center gap-3 px-6 py-4 font-semibold text-center transition-colors border-b-2",
              reportType === tab.id
                ? "text-brand-600 border-brand-600 bg-brand-50"
                : "text-slate-600 hover:text-slate-900 border-transparent"
            )}
          >
            <tab.icon className="w-5 h-5" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Report Content */}
      <div className="space-y-8">
        {reportType === 'overview' && (
          <div className="space-y-8">
            {/* Key Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  title: 'Total Farmers',
                  value: overviewData.totalFarmers.toLocaleString(),
                  icon: Users,
                  color: 'text-blue-600',
                  bgColor: 'bg-blue-50'
                },
                {
                  title: 'Active Loans',
                  value: overviewData.activeLoans.toLocaleString(),
                  icon: FileText,
                  color: 'text-green-600',
                  bgColor: 'bg-green-50'
                },
                {
                  title: 'Total Loan Value',
                  value: `₹${(overviewData.totalLoanAmount / 100000).toFixed(0)}L`,
                  icon: DollarSign,
                  color: 'text-purple-600',
                  bgColor: 'bg-purple-50'
                },
                {
                  title: 'Avg Risk Score',
                  value: `${overviewData.averageRiskScore}%`,
                  icon: AlertTriangle,
                  color: 'text-amber-600',
                  bgColor: 'bg-amber-50'
                }
              ].map((metric, i) => (
                <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 card-shadow">
                  <div className="flex items-center justify-between mb-4">
                    <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center", metric.bgColor)}>
                      <metric.icon className={cn("w-6 h-6", metric.color)} />
                    </div>
                    <span className="text-2xl font-extrabold text-slate-900">{metric.value}</span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-600 uppercase tracking-widest">{metric.title}</h3>
                </div>
              ))}
            </div>

            {/* Risk Distribution Chart */}
            <div className="bg-white p-8 rounded-2xl border border-slate-200 card-shadow">
              <h3 className="text-2xl font-extrabold text-slate-900 mb-6">Risk Distribution</h3>
              <div className="h-80 flex items-center justify-center">
                <div className="text-center">
                  <p className="text-lg font-semibold text-slate-600">Chart Coming Soon</p>
                  <p className="text-sm text-slate-400">Low Risk: {riskDistributionData[0].value} farmers</p>
                  <p className="text-sm text-slate-400">Medium Risk: {riskDistributionData[1].value} farmers</p>
                  <p className="text-sm text-slate-400">High Risk: {riskDistributionData[2].value} farmers</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {reportType === 'risk' && (
          <div className="space-y-8">
            {/* Risk Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  title: 'High Risk Farmers',
                  value: overviewData.highRiskFarmers,
                  subtitle: 'Require immediate attention',
                  color: 'text-red-600',
                  bgColor: 'bg-red-50'
                },
                {
                  title: 'Interventions This Month',
                  value: overviewData.interventionsThisMonth,
                  subtitle: 'Actions taken',
                  color: 'text-blue-600',
                  bgColor: 'bg-blue-50'
                },
                {
                  title: 'Notifications Sent',
                  value: overviewData.notificationsSent,
                  subtitle: 'Alerts delivered',
                  color: 'text-green-600',
                  bgColor: 'bg-green-50'
                }
              ].map((item, i) => (
                <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 card-shadow">
                  <div className="text-center">
                    <div className={cn("w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4", item.bgColor)}>
                      <AlertTriangle className={cn("w-8 h-8", item.color)} />
                    </div>
                    <div className="text-3xl font-extrabold text-slate-900 mb-2">{item.value}</div>
                    <h3 className="text-lg font-bold text-slate-900 mb-1">{item.title}</h3>
                    <p className="text-sm text-slate-500">{item.subtitle}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Crop Risk Analysis */}
            <div className="bg-white p-8 rounded-2xl border border-slate-200 card-shadow">
              <h3 className="text-2xl font-extrabold text-slate-900 mb-6">Crop-wise Risk Analysis</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th className="text-left py-4 px-4 font-bold text-slate-900">Crop</th>
                      <th className="text-center py-4 px-4 font-bold text-slate-900">Farmers</th>
                      <th className="text-center py-4 px-4 font-bold text-slate-900">Avg Risk</th>
                      <th className="text-center py-4 px-4 font-bold text-slate-900">Loan Value</th>
                      <th className="text-center py-4 px-4 font-bold text-slate-900">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cropPerformanceData.map((crop, i) => (
                      <tr key={i} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="py-4 px-4 font-semibold text-slate-900">{crop.crop}</td>
                        <td className="py-4 px-4 text-center text-slate-700">{crop.farmers}</td>
                        <td className="py-4 px-4 text-center">
                          <span className={cn(
                            "px-3 py-1 rounded-full text-xs font-bold",
                            crop.avgRisk > 60 ? "bg-red-100 text-red-700" :
                            crop.avgRisk > 40 ? "bg-amber-100 text-amber-700" :
                            "bg-green-100 text-green-700"
                          )}>
                            {crop.avgRisk}%
                          </span>
                        </td>
                        <td className="py-4 px-4 text-center text-slate-700">₹{(crop.loans / 100000).toFixed(1)}L</td>
                        <td className="py-4 px-4 text-center">
                          {crop.avgRisk > 60 ? (
                            <span className="text-red-600 flex items-center justify-center gap-1">
                              <AlertTriangle className="w-4 h-4" />
                              High Risk
                            </span>
                          ) : crop.avgRisk > 40 ? (
                            <span className="text-amber-600 flex items-center justify-center gap-1">
                              <Clock className="w-4 h-4" />
                              Monitor
                            </span>
                          ) : (
                            <span className="text-green-600 flex items-center justify-center gap-1">
                              <CheckCircle className="w-4 h-4" />
                              Stable
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {reportType === 'performance' && (
          <div className="space-y-8">
            {/* Performance Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  title: 'Recovery Rate',
                  value: `${overviewData.recoveryRate}%`,
                  change: '+2.1%',
                  trend: 'up',
                  icon: TrendingUp
                },
                {
                  title: 'Default Rate',
                  value: '12.5%',
                  change: '-1.3%',
                  trend: 'down',
                  icon: TrendingDown
                },
                {
                  title: 'Intervention Success',
                  value: '78.3%',
                  change: '+5.2%',
                  trend: 'up',
                  icon: CheckCircle
                },
                {
                  title: 'Response Time',
                  value: '2.4 days',
                  change: '-0.8 days',
                  trend: 'down',
                  icon: Clock
                }
              ].map((metric, i) => (
                <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 card-shadow">
                  <div className="flex items-center justify-between mb-4">
                    <metric.icon className={cn(
                      "w-8 h-8",
                      metric.trend === 'up' ? "text-green-600" : "text-red-600"
                    )} />
                    <div className={cn(
                      "text-sm font-bold",
                      metric.trend === 'up' ? "text-green-600" : "text-red-600"
                    )}>
                      {metric.change}
                    </div>
                  </div>
                  <div className="text-2xl font-extrabold text-slate-900 mb-2">{metric.value}</div>
                  <h3 className="text-sm font-bold text-slate-600 uppercase tracking-widest">{metric.title}</h3>
                </div>
              ))}
            </div>

            {/* Monthly Trends Chart */}
            <div className="bg-white p-8 rounded-2xl border border-slate-200 card-shadow">
              <h3 className="text-2xl font-extrabold text-slate-900 mb-6">Monthly Performance Trends</h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthlyTrendsData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="month" stroke="#64748b" />
                    <YAxis stroke="#64748b" />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="farmers"
                      stroke="#3b82f6"
                      strokeWidth={3}
                      name="Total Farmers"
                    />
                    <Line
                      type="monotone"
                      dataKey="loans"
                      stroke="#10b981"
                      strokeWidth={3}
                      name="Active Loans"
                    />
                    <Line
                      type="monotone"
                      dataKey="risk"
                      stroke="#f59e0b"
                      strokeWidth={3}
                      name="Avg Risk Score"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {reportType === 'trends' && (
          <div className="space-y-8">
            {/* Trend Analysis */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Regional Distribution */}
              <div className="bg-white p-8 rounded-2xl border border-slate-200 card-shadow">
                <h3 className="text-2xl font-extrabold text-slate-900 mb-6">Regional Distribution</h3>
                <div className="space-y-4">
                  {[
                    { region: 'Andhra Pradesh', farmers: 89, percentage: 36 },
                    { region: 'Maharashtra', farmers: 67, percentage: 27 },
                    { region: 'Karnataka', farmers: 45, percentage: 18 },
                    { region: 'Tamil Nadu', farmers: 34, percentage: 14 },
                    { region: 'Telangana', farmers: 10, percentage: 4 }
                  ].map((region, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 rounded-full bg-brand-500"></div>
                        <span className="font-semibold text-slate-900">{region.region}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-sm text-slate-600">{region.farmers} farmers</span>
                        <div className="w-20 bg-slate-200 rounded-full h-2">
                          <div
                            className="bg-brand-500 h-2 rounded-full"
                            style={{ width: `${region.percentage}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-bold text-slate-900 w-12">{region.percentage}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Risk Trend Over Time */}
              <div className="bg-white p-8 rounded-2xl border border-slate-200 card-shadow">
                <h3 className="text-2xl font-extrabold text-slate-900 mb-6">Risk Score Trends</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyTrendsData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="month" stroke="#64748b" />
                      <YAxis stroke="#64748b" />
                      <Tooltip />
                      <Bar dataKey="risk" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Predictive Insights */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-8 rounded-2xl border border-blue-200">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-xl font-extrabold text-slate-900 mb-2">Predictive Insights</h3>
                  <div className="space-y-3 text-slate-700">
                    <p>• <strong>Risk scores are expected to decrease by 8%</strong> in the next quarter due to favorable monsoon predictions.</p>
                    <p>• <strong>Cotton farmers in Maharashtra</strong> show highest risk concentration - recommend targeted interventions.</p>
                    <p>• <strong>Recovery rates improved by 15%</strong> following SMS notification campaigns.</p>
                    <p>• <strong>Weather-dependent crops</strong> (rice, sugarcane) show seasonal risk patterns that can be predicted 30 days in advance.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};