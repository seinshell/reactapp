import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Menu, Calendar, MapPin, Sparkles, Clock, Beer, Crown } from 'lucide-react';

const Index = () => {
  return (
    <div className="flex flex-col items-center min-h-[calc(100vh-80px)] bg-black text-white p-4 md:p-8">
      <div className="flex flex-col items-center justify-center w-full max-w-md text-center">
        {/* Logo */}
        <img src="/caribbean-logo.png" alt="Caribbean Pub & Restaurant Logo" className="h-44 w-auto mb-8 mt-8" />
        <h1 className="text-xl font-semibold text-yellow-400 mb-8">maya qiymetine istirahet et</h1>

        {/* Navigation Buttons */}
        <div className="grid grid-cols-2 gap-4 w-full mb-8">
          <Button asChild className="h-28 flex flex-col items-center justify-center bg-yellow-500 hover:bg-yellow-600 text-black text-lg font-semibold rounded-lg shadow-md">
            <Link to="/menu">
              <Menu className="h-8 w-8 mb-2" />
              <span>Menyu</span>
            </Link>
          </Button>
          <Button asChild className="h-28 flex flex-col items-center justify-center bg-gray-800 hover:bg-gray-700 text-white text-lg font-semibold rounded-lg shadow-md">
            <Link to="/reservations">
              <Calendar className="h-8 w-8 mb-2" />
              <span>Rezervasiya</span>
            </Link>
          </Button>
          <Button asChild className="h-28 flex flex-col items-center justify-center bg-gray-800 hover:bg-gray-700 text-white text-lg font-semibold rounded-lg shadow-md">
            <Link to="/branches">
              <MapPin className="h-8 w-8 mb-2" />
              <span>Filiallar</span>
            </Link>
          </Button>
          <Button asChild className="h-28 flex flex-col items-center justify-center bg-purple-600 hover:bg-purple-700 text-white text-lg font-semibold rounded-lg shadow-md">
            <Link to="/subscribe">
              <Crown className="h-8 w-8 mb-2" />
              <span>Abunə ol</span>
            </Link>
          </Button>
        </div>

        {/* Information Section */}
        <div className="bg-gray-800 p-6 rounded-lg shadow-md w-full space-y-4 text-white mb-8">
          <div className="flex items-center text-lg">
            <Sparkles className="h-6 w-6 text-green-400 mr-3" />
            <span>Maya dəyərinə menyu</span>
          </div>
          <div className="flex items-center text-lg">
            <Clock className="h-6 w-6 text-yellow-400 mr-3" />
            <span>Giriş 5 + Saatı adama 1 manat</span>
          </div>
          <div className="flex items-center text-lg">
            <Beer className="h-6 w-6 text-yellow-400 mr-3" />
            <span>İçkilər marketdən ucuz</span>
          </div>
        </div>

        {/* About Us Section */}
        <div className="w-full">
           <Button variant="link" className="text-white text-xl font-semibold">Bizim Haqqımızda</Button>
        </div>
      </div>
    </div>
  );
};

export default Index;