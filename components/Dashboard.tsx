import React from 'react';
import { Shield, TrendingDown, Bell, Check, Car } from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';

const mockRateHistory = [
  { month: 'Jan', rate: 7.2 },
  { month: 'Feb', rate: 7.0 },
  { month: 'Mar', rate: 6.8 },
  { month: 'Apr', rate: 6.9 },
  { month: 'May', rate: 6.5 },
  { month: 'Jun', rate: 6.2 },
];

const Dashboard: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <div className="bg-slate-900 pb-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
          <h1 className="text-3xl font-bold text-white">Refi Sentinel</h1>
          <p className="mt-2 text-slate-300">Continuous monitoring active. We're watching for rate drops.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-24">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Status Card */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                  <Car className="w-5 h-5 mr-2 text-apricot-600"/>
                  2022 Toyota RAV4
                </h3>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  <Shield className="w-3 h-3 mr-1" />
                  Protected
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-500">Current APR</p>
                  <p className="text-2xl font-bold text-gray-900">8.5%</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-500">Target APR</p>
                  <p className="text-2xl font-bold text-green-600">6.2%</p>
                </div>
              </div>

              <div className="h-64">
                 <p className="text-sm font-medium text-gray-500 mb-4">Market Rate Trend (Prime 720+)</p>
                 <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={mockRateHistory}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="month" />
                      <YAxis domain={[5, 10]} />
                      <Tooltip />
                      <Line type="monotone" dataKey="rate" stroke="#ea580c" strokeWidth={2} dot={{r: 4}} activeDot={{r: 6}} />
                    </LineChart>
                 </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Action Sidebar */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
               <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                 <Bell className="w-5 h-5 mr-2 text-apricot-600" />
                 Alerts
               </h3>
               <div className="space-y-4">
                 <div className="flex items-start">
                   <div className="flex-shrink-0">
                     <div className="h-2 w-2 mt-2 rounded-full bg-green-500"></div>
                   </div>
                   <div className="ml-3">
                     <p className="text-sm text-gray-900 font-medium">Credit Score Improved</p>
                     <p className="text-xs text-gray-500">Your FICO score went up 12 points. You're closer to Tier 1 rates.</p>
                   </div>
                 </div>
                  <div className="flex items-start">
                   <div className="flex-shrink-0">
                     <div className="h-2 w-2 mt-2 rounded-full bg-apricot-500"></div>
                   </div>
                   <div className="ml-3">
                     <p className="text-sm text-gray-900 font-medium">Fed Rate Cut Forecast</p>
                     <p className="text-xs text-gray-500">Analysts predict a rate cut in Q3. Be ready to refi.</p>
                   </div>
                 </div>
               </div>
            </div>

             <div className="bg-gradient-to-br from-apricot-500 to-orange-600 rounded-xl shadow-lg p-6 text-white">
                <h3 className="font-bold text-lg mb-2">Unlock Statement Guard</h3>
                <p className="text-sm opacity-90 mb-4">
                  Automatically audit your monthly statements for bogus late fees and hidden charges.
                </p>
                <button className="w-full bg-white text-apricot-600 font-semibold py-2 rounded-lg text-sm hover:bg-gray-50 transition-colors">
                  Upgrade ($8/mo)
                </button>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Dashboard;