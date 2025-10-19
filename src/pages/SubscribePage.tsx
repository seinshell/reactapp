import React from 'react';
import { Crown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const SubscribePage = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] bg-black text-white p-4 md:p-8">
      <div className="text-center">
        <Crown className="h-24 w-24 text-purple-400 mx-auto mb-6" />
        <h1 className="text-3xl font-bold mb-4 text-purple-400">Premium Abunəlik</h1>
        <p className="text-muted-foreground text-lg mb-8">
          Bu funksiya hazırda aktiv deyil. Tezliklə əlavə olunacaq!
        </p>
        <Button asChild className="bg-purple-500 hover:bg-purple-600 text-white">
          <Link to="/">Ana Səhifəyə Qayıt</Link>
        </Button>
      </div>
    </div>
  );
};

export default SubscribePage;