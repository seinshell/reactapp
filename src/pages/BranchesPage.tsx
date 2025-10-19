import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { showError } from '@/utils/toast';
import { Loader2, MapPin } from 'lucide-react';

interface Branch {
  id: string;
  name: string;
  address: string;
}

// Helper to map branch names to image URLs
const branchImageMap: { [key: string]: string } = {
  'Axundov': '/branches/axundov.png',
  'Ayna Sultanova': '/branches/ayna.png',
  'Xalqlar Dostluğu': '/branches/xalqlar.png',
};

const BranchesPage = () => {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBranches = async () => {
      const { data, error } = await supabase
        .from('branches')
        .select('id, name, address');
      
      if (error) {
        showError('Filiallar yüklənərkən xəta baş verdi: ' + error.message);
      } else {
        setBranches(data || []);
      }
      setLoading(false);
    };
    fetchBranches();
  }, []);

  return (
    <div className="flex flex-col items-center min-h-[calc(100vh-80px)] bg-black text-white p-4 md:p-8">
      <div className="w-full max-w-4xl mx-auto text-center">
        <MapPin className="h-24 w-24 text-orange-400 mx-auto mb-6" />
        <h1 className="text-3xl font-bold mb-4 text-orange-400">Filiallarımız</h1>
        <p className="text-muted-foreground text-lg mb-8">Sizə ən yaxın filialı seçin.</p>

        {loading ? (
          <div className="flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-orange-400" />
            <span className="ml-2">Filiallar yüklənir...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {branches.map((branch) => (
              <Link key={branch.id} to={`/branches/${branch.id}`}>
                <Card className="bg-gray-800 border-gray-700 text-white overflow-hidden shadow-lg hover:shadow-orange-400/20 transition-shadow duration-300 h-full">
                  <img 
                    src={branchImageMap[branch.name] || '/placeholder.svg'} 
                    alt={branch.name} 
                    className="w-full h-48 object-cover"
                  />
                  <CardHeader>
                    <CardTitle className="text-orange-400">{branch.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-300">{branch.address}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default BranchesPage;