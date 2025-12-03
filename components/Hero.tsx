import React from 'react';
import { ArrowRight, Scissors } from 'lucide-react';

interface HeroProps {
  onStart: () => void;
}

const Hero: React.FC<HeroProps> = ({ onStart }) => {
  return (
    <div className="relative overflow-hidden bg-white pt-16 pb-32 space-y-24">
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="lg:grid lg:grid-cols-12 lg:gap-8">
          <div className="sm:text-center md:max-w-2xl md:mx-auto lg:col-span-6 lg:text-left">
            <div className="inline-flex items-center text-sm font-semibold text-apricot-600 bg-apricot-50 px-3 py-1 rounded-full mb-4">
              <Scissors className="w-4 h-4 mr-2" />
              <span>MVP Launch: Snap & Slice</span>
            </div>
            <h1>
              <span className="block text-sm font-semibold tracking-wide text-gray-500 uppercase sm:text-base lg:text-sm xl:text-base">
                Don't sign until you scan
              </span>
              <span className="mt-1 block text-4xl tracking-tight font-extrabold sm:text-5xl xl:text-6xl">
                <span className="block text-slate-900">Slice the fat out of</span>
                <span className="block text-apricot-600">your auto loan.</span>
              </span>
            </h1>
            <p className="mt-3 text-base text-gray-500 sm:mt-5 sm:text-xl lg:text-lg xl:text-xl">
              Upload your contract photo. APRicut flags hidden junk fees, high rate mark-ups, and bad math in seconds. Get the true price before the ink dries.
            </p>
            <div className="mt-8 sm:max-w-lg sm:mx-auto sm:text-center lg:text-left lg:mx-0">
              <button
                onClick={onStart}
                className="inline-flex items-center justify-center px-8 py-4 border border-transparent text-base font-medium rounded-full shadow-sm text-white bg-apricot-600 hover:bg-apricot-700 md:text-lg md:px-10 transition-all transform hover:scale-105"
              >
                Scan My Contract
                <ArrowRight className="ml-2 w-5 h-5" />
              </button>
              <p className="mt-3 text-sm text-gray-500">
                No credit check required. 100% secure.
              </p>
            </div>
          </div>
          <div className="mt-12 relative sm:max-w-lg sm:mx-auto lg:mt-0 lg:max-w-none lg:mx-0 lg:col-span-6 lg:flex lg:items-center">
            <div className="relative mx-auto w-full rounded-lg shadow-lg lg:max-w-md overflow-hidden">
               <div className="relative block w-full bg-white rounded-lg overflow-hidden">
                  <img
                    className="w-full"
                    src="https://picsum.photos/800/600?grayscale"
                    alt="App screenshot mock"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent flex items-end p-6">
                     <div className="text-white">
                        <div className="font-bold text-xl">Did you know?</div>
                        <p className="text-sm opacity-90">Dealers often mark up your APR by 2%. That costs you $2,000+.</p>
                     </div>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;