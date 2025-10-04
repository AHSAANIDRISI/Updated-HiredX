import React, { useState } from 'react';
import Preloader from '../components/ui/Preloader';
import { Button } from '../components/ui/button';

const PreloaderDemo: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);

  const simulateLoading = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
    }, 3000); // 3 seconds loading simulation
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-8">Preloader Component Demo</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Basic Preloader */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Basic Preloader</h2>
            <div className="h-32 border-2 border-dashed border-gray-300 rounded-lg">
              <Preloader />
            </div>
          </div>

          {/* Interactive Loading Demo */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Interactive Loading Demo</h2>
            <div className="h-32 border-2 border-dashed border-gray-300 rounded-lg mb-4">
              {isLoading ? (
                <Preloader />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500">
                  Click button to start loading
                </div>
              )}
            </div>
            <Button 
              onClick={simulateLoading} 
              disabled={isLoading}
              className="w-full"
            >
              {isLoading ? 'Loading...' : 'Start Loading'}
            </Button>
          </div>

          {/* Different Sizes */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Different Sizes</h2>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600 mb-2">Small (scale-75)</p>
                <div className="h-16 border border-gray-200 rounded">
                  <Preloader className="scale-75" />
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-2">Normal</p>
                <div className="h-16 border border-gray-200 rounded">
                  <Preloader />
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-2">Large (scale-125)</p>
                <div className="h-20 border border-gray-200 rounded">
                  <Preloader className="scale-125" />
                </div>
              </div>
            </div>
          </div>

          {/* Usage in Cards */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Usage in Cards</h2>
            <div className="space-y-4">
              <div className="border border-gray-200 rounded-lg p-4">
                <h3 className="font-medium mb-2">Loading Content...</h3>
                <div className="h-12">
                  <Preloader />
                </div>
              </div>
              <div className="border border-gray-200 rounded-lg p-4">
                <h3 className="font-medium mb-2">Processing Data...</h3>
                <div className="h-12">
                  <Preloader />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Usage Instructions */}
        <div className="mt-8 bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Usage Instructions</h2>
          <div className="prose max-w-none">
            <h3 className="text-lg font-medium">Basic Usage:</h3>
            <pre className="bg-gray-100 p-4 rounded-lg text-sm overflow-x-auto">
{`import Preloader from '../components/ui/Preloader';

// Basic usage
<Preloader />

// With custom className
<Preloader className="scale-75" />

// In a loading state
{isLoading ? <Preloader /> : <YourContent />}`}
            </pre>
            
            <h3 className="text-lg font-medium mt-6">Props:</h3>
            <ul className="list-disc list-inside space-y-1">
              <li><code className="bg-gray-100 px-2 py-1 rounded">className</code> (optional): Additional CSS classes for styling</li>
            </ul>
            
            <h3 className="text-lg font-medium mt-6">Features:</h3>
            <ul className="list-disc list-inside space-y-1">
              <li>Smooth CSS animation with no JavaScript dependencies</li>
              <li>Responsive design that works on all screen sizes</li>
              <li>Customizable through CSS classes</li>
              <li>Lightweight and performant</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PreloaderDemo;