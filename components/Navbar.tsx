import React from 'react';
import { Slice } from 'lucide-react';

interface NavbarProps {
  onHome: () => void;
  onDashboard: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ onHome, onDashboard }) => {
  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center cursor-pointer" onClick={onHome}>
            <div className="flex-shrink-0 flex items-center">
              <div className="bg-apricot-100 p-2 rounded-lg">
                <Slice className="h-6 w-6 text-apricot-600" />
              </div>
              <span className="ml-2 text-xl font-bold text-slate-900">APRicut</span>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <button 
              onClick={onDashboard}
              className="text-gray-600 hover:text-apricot-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
            >
              Refi Sentinel
            </button>
            <button className="bg-slate-900 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-slate-800 transition-colors">
              Get App
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;