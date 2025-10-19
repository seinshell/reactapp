import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { showError } from '@/utils/toast';
import { Loader2, MapPin, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Branch {
  id: string;
  name: string;
  address: string;
}

interface Hall {
  id: string;
  name: string;
  map_image_url: string | null;
}

const BranchDetailPage = () => {
  const { branchId } = useParams<{ branchId: string }>();
  const [branch, setBranch] = useState<Branch | null>(null);
  const [halls, setHalls] = useState<Hall[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBranchDetails = async () => {
      if (!branchId) return;
      setLoading(true);

      // Fetch branch details
      const { data: branchData, error: branchError } = await supabase
        .from('branches')
        .select('*')
        .eq('id', branchId)
        .single();

      if (branchError) {
        showError('Filial məlumatları yüklənərkən xəta baş verdi: ' + branchError.message);
        setLoading(false);
        return;
      }
      setBranch(branchData);

      // Fetch halls for the branch
      const { data: hallsData, error: hallsError } = await supabase
        .from('branch_halls')
        .select('id, name, map_image_url')
        .eq('branch_id', branchId)
        .order('hall_number');

      if (hallsError) {
        showError('Zal məlumatları yüklənərkən xəta baş verdi: ' + hallsError.message);
      } else {
        setHalls(hallsData || []);
      }

      setLoading(false);
    };

    fetchBranchDetails();
  }, [branchId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-white">
        <Loader2 className="h-8 w-8 animate-spin mr-2" />
        Yüklənir...
      </div>
    );
  }

  if (!branch) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-white">
        <p>Filial tapılmadı.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center min-h-[calc(100vh-80px)] bg-black text-white p-4 md:p-8">
      <div className="w-full max-w-4xl mx-auto text-center">
        <div className="relative mb-8">
          <Link to="/branches" className="absolute top-0 left-0 text-gray-400 hover:text-white">
            <ArrowLeft className="h-8 w-8" />
          </Link>
          <MapPin className="h-24 w-24 text-orange-400 mx-auto" />
        </div>
        <h1 className="text-3xl font-bold mb-2 text-orange-400">{branch.name}</h1>
        <p className="text-muted-foreground text-lg mb-8">{branch.address}</p>
        
        <Button asChild className="mb-8 bg-orange-500 hover:bg-orange-600 text-black font-semibold">
          <Link to="/reservations" state={{ selectedBranchId: branch.id }}>Bu filialda rezervasiya et</Link>
        </Button>

        <div className="space-y-12">
          {halls.length > 0 ? (
            halls.map(hall => (
              <div key={hall.id}>
                <h2 className="text-2xl font-semibold text-orange-300 mb-4">{hall.name}</h2>
                {hall.map_image_url ? (
                  <div className="bg-gray-900 rounded-lg overflow-hidden shadow-lg border border-gray-700">
                    <img src={hall.map_image_url} alt={`${branch.name} - ${hall.name} planı`} className="w-full h-auto" />
                  </div>
                ) : (
                  <p className="text-gray-400">Bu zal üçün plan mövcud deyil.</p>
                )}
              </div>
            ))
          ) : (
            <p className="text-gray-400">Bu filial üçün zal planı tapılmadı.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default BranchDetailPage;