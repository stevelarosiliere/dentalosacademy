import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, Users, Calendar, Target, DollarSign, LineChart, BarChart3 } from "lucide-react";
import { LineChart as RechartsLineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';

export default function GrowthManagementPage() {
  // Sample revenue data for the last 6 months
  const revenueData = [
    {
      month: 'Jan',
      cleanings: 42000,
      fillings: 31000,
      veneers: 28000,
      crowns: 15000,
      implants: 12000,
      emergency: 8000
    },
    {
      month: 'Feb',
      cleanings: 45000,
      fillings: 29000,
      veneers: 32000,
      crowns: 18000,
      implants: 14000,
      emergency: 9000
    },
    {
      month: 'Mar',
      cleanings: 48000,
      fillings: 33000,
      veneers: 35000,
      crowns: 16000,
      implants: 16000,
      emergency: 7000
    },
    {
      month: 'Apr',
      cleanings: 51000,
      fillings: 35000,
      veneers: 38000,
      crowns: 19000,
      implants: 18000,
      emergency: 10000
    },
    {
      month: 'May',
      cleanings: 49000,
      fillings: 37000,
      veneers: 42000,
      crowns: 21000,
      implants: 20000,
      emergency: 11000
    },
    {
      month: 'Jun',
      cleanings: 53000,
      fillings: 39000,
      veneers: 45000,
      crowns: 23000,
      implants: 22000,
      emergency: 12000
    }
  ];

  // Full year revenue data for yearly comparison
  const yearlyRevenueData = [
    {
      month: 'Jan',
      total: 136000,
      cleanings: 42000,
      fillings: 31000,
      veneers: 28000,
      crowns: 15000,
      implants: 12000,
      emergency: 8000
    },
    {
      month: 'Feb',
      total: 147000,
      cleanings: 45000,
      fillings: 29000,
      veneers: 32000,
      crowns: 18000,
      implants: 14000,
      emergency: 9000
    },
    {
      month: 'Mar',
      total: 155000,
      cleanings: 48000,
      fillings: 33000,
      veneers: 35000,
      crowns: 16000,
      implants: 16000,
      emergency: 7000
    },
    {
      month: 'Apr',
      total: 171000,
      cleanings: 51000,
      fillings: 35000,
      veneers: 38000,
      crowns: 19000,
      implants: 18000,
      emergency: 10000
    },
    {
      month: 'May',
      total: 180000,
      cleanings: 49000,
      fillings: 37000,
      veneers: 42000,
      crowns: 21000,
      implants: 20000,
      emergency: 11000
    },
    {
      month: 'Jun',
      total: 194000,
      cleanings: 53000,
      fillings: 39000,
      veneers: 45000,
      crowns: 23000,
      implants: 22000,
      emergency: 12000
    },
    {
      month: 'Jul',
      total: 189000,
      cleanings: 55000,
      fillings: 41000,
      veneers: 43000,
      crowns: 20000,
      implants: 19000,
      emergency: 11000
    },
    {
      month: 'Aug',
      total: 202000,
      cleanings: 58000,
      fillings: 44000,
      veneers: 47000,
      crowns: 24000,
      implants: 21000,
      emergency: 8000
    },
    {
      month: 'Sep',
      total: 215000,
      cleanings: 62000,
      fillings: 46000,
      veneers: 52000,
      crowns: 26000,
      implants: 23000,
      emergency: 6000
    },
    {
      month: 'Oct',
      total: 198000,
      cleanings: 56000,
      fillings: 42000,
      veneers: 48000,
      crowns: 22000,
      implants: 20000,
      emergency: 10000
    },
    {
      month: 'Nov',
      total: 223000,
      cleanings: 64000,
      fillings: 48000,
      veneers: 55000,
      crowns: 28000,
      implants: 25000,
      emergency: 3000
    },
    {
      month: 'Dec',
      total: 187000,
      cleanings: 52000,
      fillings: 38000,
      veneers: 44000,
      crowns: 24000,
      implants: 22000,
      emergency: 7000
    }
  ];

  // Current month totals for cards
  const currentMonth = revenueData[revenueData.length - 1];
  const totalRevenue = Object.values(currentMonth).reduce((sum, value) => 
    typeof value === 'number' ? sum + value : sum, 0
  );

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header Section */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-3">
            <div className="p-3 bg-[#1bf7da]/20 rounded-full">
              <TrendingUp className="h-8 w-8 text-[#1bf7da]" />
            </div>
            <h1 className="text-4xl font-bold text-black dark:text-white">
              Business Management
            </h1>
          </div>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Track revenue streams, analyze growth patterns, and optimize your Austin dental practice performance
          </p>
        </div>

        {/* Revenue Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-2 border-[#1bf7da]/40 shadow-lg shadow-[#1bf7da]/20 bg-white/20 dark:bg-slate-800/20 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 dark:text-gray-300 text-sm font-medium">Total Revenue</p>
                  <p className="text-3xl font-bold text-black dark:text-white">${(totalRevenue / 1000).toFixed(0)}K</p>
                  <p className="text-gray-500 dark:text-gray-400 text-xs mt-1">This month</p>
                </div>
                <DollarSign className="h-10 w-10 text-[#1bf7da]" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-[#1bf7da]/40 shadow-lg shadow-[#1bf7da]/20 bg-white/20 dark:bg-slate-800/20 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 dark:text-gray-300 text-sm font-medium">Top Service</p>
                  <p className="text-3xl font-bold text-black dark:text-white">${(currentMonth.cleanings / 1000).toFixed(0)}K</p>
                  <p className="text-gray-500 dark:text-gray-400 text-xs mt-1">Cleanings</p>
                </div>
                <Target className="h-10 w-10 text-[#1bf7da]" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-[#1bf7da]/40 shadow-lg shadow-[#1bf7da]/20 bg-white/20 dark:bg-slate-800/20 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 dark:text-gray-300 text-sm font-medium">Growth Rate</p>
                  <p className="text-3xl font-bold text-black dark:text-white">+12%</p>
                  <p className="text-gray-500 dark:text-gray-400 text-xs mt-1">Month over month</p>
                </div>
                <TrendingUp className="h-10 w-10 text-[#1bf7da]" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-[#1bf7da]/40 shadow-lg shadow-[#1bf7da]/20 bg-white/20 dark:bg-slate-800/20 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 dark:text-gray-300 text-sm font-medium">New Patients</p>
                  <p className="text-3xl font-bold text-black dark:text-white">127</p>
                  <p className="text-gray-500 dark:text-gray-400 text-xs mt-1">This month</p>
                </div>
                <Users className="h-10 w-10 text-[#1bf7da]" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Revenue Streams Chart */}
        <Card className="shadow-xl border-2 border-[#1bf7da]/40 bg-white/20 dark:bg-slate-800/20 backdrop-blur-md">
          <CardHeader className="border-b border-[#1bf7da]/20 bg-[#1bf7da]/5 rounded-t-lg">
            <CardTitle className="text-2xl flex items-center gap-3">
              <LineChart className="h-6 w-6 text-[#1bf7da]" />
              Revenue Streams Analytics
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="h-96 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsLineChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis 
                    dataKey="month" 
                    stroke="#64748b"
                    fontSize={12}
                  />
                  <YAxis 
                    stroke="#64748b"
                    fontSize={12}
                    tickFormatter={(value) => `$${(value/1000).toFixed(0)}K`}
                  />
                  <Tooltip 
                    formatter={(value) => [`$${value.toLocaleString()}`, '']}
                    labelStyle={{ color: '#000' }}
                    contentStyle={{ 
                      backgroundColor: '#fff', 
                      border: '2px solid #1bf7da',
                      borderRadius: '8px',
                      boxShadow: '0 10px 25px -3px rgb(27 247 218 / 0.2)'
                    }}
                  />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="cleanings" 
                    stroke="#1bf7da" 
                    strokeWidth={3}
                    name="Cleanings"
                    dot={{ fill: '#1bf7da', strokeWidth: 2, r: 5 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="fillings" 
                    stroke="#16d4b8" 
                    strokeWidth={3}
                    name="Fillings"
                    dot={{ fill: '#16d4b8', strokeWidth: 2, r: 5 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="veneers" 
                    stroke="#2effdf" 
                    strokeWidth={3}
                    name="Veneers"
                    dot={{ fill: '#2effdf', strokeWidth: 2, r: 5 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="crowns" 
                    stroke="#64748b" 
                    strokeWidth={3}
                    name="Crowns"
                    dot={{ fill: '#64748b', strokeWidth: 2, r: 5 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="implants" 
                    stroke="#475569" 
                    strokeWidth={3}
                    name="Implants"
                    dot={{ fill: '#475569', strokeWidth: 2, r: 5 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="emergency" 
                    stroke="#94a3b8" 
                    strokeWidth={3}
                    name="Emergency"
                    dot={{ fill: '#94a3b8', strokeWidth: 2, r: 5 }}
                  />
                </RechartsLineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Yearly Revenue Comparison */}
        <Card className="shadow-xl border-2 border-[#1bf7da]/40 bg-white/20 dark:bg-slate-800/20 backdrop-blur-md">
          <CardHeader className="border-b border-[#1bf7da]/20 bg-[#1bf7da]/5 rounded-t-lg">
            <CardTitle className="text-2xl flex items-center gap-3">
              <BarChart3 className="h-6 w-6 text-[#1bf7da]" />
              Yearly Revenue Comparison
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* Total Revenue by Month Bar Chart */}
              <div>
                <h3 className="text-lg font-semibold text-black dark:text-white mb-4">Total Monthly Revenue</h3>
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={yearlyRevenueData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis 
                        dataKey="month" 
                        stroke="#64748b"
                        fontSize={12}
                      />
                      <YAxis 
                        stroke="#64748b"
                        fontSize={12}
                        tickFormatter={(value) => `$${(value/1000).toFixed(0)}K`}
                      />
                      <Tooltip 
                        formatter={(value) => [`$${value.toLocaleString()}`, 'Total Revenue']}
                        labelStyle={{ color: '#000' }}
                        contentStyle={{ 
                          backgroundColor: '#fff', 
                          border: '2px solid #1bf7da',
                          borderRadius: '8px',
                          boxShadow: '0 10px 25px -3px rgb(27 247 218 / 0.2)'
                        }}
                      />
                      <Bar 
                        dataKey="total" 
                        fill="#1bf7da"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Service Distribution Stacked Bar Chart */}
              <div>
                <h3 className="text-lg font-semibold text-black dark:text-white mb-4">Service Distribution by Month</h3>
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={yearlyRevenueData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis 
                        dataKey="month" 
                        stroke="#64748b"
                        fontSize={12}
                      />
                      <YAxis 
                        stroke="#64748b"
                        fontSize={12}
                        tickFormatter={(value) => `$${(value/1000).toFixed(0)}K`}
                      />
                      <Tooltip 
                        formatter={(value) => [`$${value.toLocaleString()}`, '']}
                        labelStyle={{ color: '#000' }}
                        contentStyle={{ 
                          backgroundColor: '#fff', 
                          border: '2px solid #1bf7da',
                          borderRadius: '8px',
                          boxShadow: '0 10px 25px -3px rgb(27 247 218 / 0.2)'
                        }}
                      />
                      <Legend />
                      <Bar dataKey="cleanings" stackId="a" fill="#1bf7da" name="Cleanings" />
                      <Bar dataKey="fillings" stackId="a" fill="#16d4b8" name="Fillings" />
                      <Bar dataKey="veneers" stackId="a" fill="#2effdf" name="Veneers" />
                      <Bar dataKey="crowns" stackId="a" fill="#64748b" name="Crowns" />
                      <Bar dataKey="implants" stackId="a" fill="#475569" name="Implants" />
                      <Bar dataKey="emergency" stackId="a" fill="#94a3b8" name="Emergency" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Monthly Comparison Summary */}
            <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-[#1bf7da]/10 dark:bg-[#1bf7da]/20 p-4 rounded-lg border border-[#1bf7da]/30">
                <h4 className="font-semibold text-black dark:text-white">Highest Month</h4>
                <p className="text-2xl font-bold text-[#1bf7da]">November</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">$223K total revenue</p>
              </div>
              <div className="bg-[#1bf7da]/10 dark:bg-[#1bf7da]/20 p-4 rounded-lg border border-[#1bf7da]/30">
                <h4 className="font-semibold text-black dark:text-white">Best Service</h4>
                <p className="text-2xl font-bold text-[#1bf7da]">Cleanings</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Consistent performer</p>
              </div>
              <div className="bg-[#1bf7da]/10 dark:bg-[#1bf7da]/20 p-4 rounded-lg border border-[#1bf7da]/30">
                <h4 className="font-semibold text-black dark:text-white">Growth Trend</h4>
                <p className="text-2xl font-bold text-[#1bf7da]">+38%</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Year over year</p>
              </div>
              <div className="bg-[#1bf7da]/10 dark:bg-[#1bf7da]/20 p-4 rounded-lg border border-[#1bf7da]/30">
                <h4 className="font-semibold text-black dark:text-white">Annual Total</h4>
                <p className="text-2xl font-bold text-[#1bf7da]">$2.16M</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Full year revenue</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Service Breakdown Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card className="border-2 border-[#1bf7da]/40 shadow-lg shadow-[#1bf7da]/20 bg-white/20 dark:bg-slate-800/20 backdrop-blur-sm hover:shadow-xl hover:shadow-[#1bf7da]/30 transition-all duration-300">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-black dark:text-white">
                <Target className="h-5 w-5 text-[#1bf7da]" />
                Growth Goals
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                Set and track your dental practice growth objectives and key performance indicators.
              </p>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Monthly Target</span>
                  <span className="font-semibold text-black dark:text-white">$200K</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Current Progress</span>
                  <span className="font-semibold text-[#1bf7da]">97%</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-[#1bf7da]/40 shadow-lg shadow-[#1bf7da]/20 bg-white/20 dark:bg-slate-800/20 backdrop-blur-sm hover:shadow-xl hover:shadow-[#1bf7da]/30 transition-all duration-300">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-black dark:text-white">
                <Users className="h-5 w-5 text-[#1bf7da]" />
                Patient Acquisition
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                Monitor new patient acquisition rates and conversion metrics from your social media efforts.
              </p>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Conversion Rate</span>
                  <span className="font-semibold text-black dark:text-white">24%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Cost per Patient</span>
                  <span className="font-semibold text-[#1bf7da]">$127</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-[#1bf7da]/40 shadow-lg shadow-[#1bf7da]/20 bg-white/20 dark:bg-slate-800/20 backdrop-blur-sm hover:shadow-xl hover:shadow-[#1bf7da]/30 transition-all duration-300">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-black dark:text-white">
                <Calendar className="h-5 w-5 text-[#1bf7da]" />
                Campaign Planning
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                Plan and execute growth campaigns tailored for your Austin dental practice.
              </p>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Active Campaigns</span>
                  <span className="font-semibold text-black dark:text-white">3</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Average ROI</span>
                  <span className="font-semibold text-[#1bf7da]">340%</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Integration Footer */}
        <Card className="shadow-lg border-2 border-[#1bf7da]/40 bg-white/20 dark:bg-slate-800/20 backdrop-blur-sm">
          <CardContent className="p-6 text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <div className="w-2 h-2 bg-[#1bf7da] rounded-full animate-pulse"></div>
              <p className="font-semibold text-black dark:text-white">Financial Integration Active</p>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Compatible with all leading fintech companies • Real-time payment processing • Automated financial reporting
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}