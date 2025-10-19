import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { showError } from '@/utils/toast';
import { Loader2, BookOpen } from 'lucide-react';

interface Branch {
  id: string;
  name: string;
  menu_webview_url: string;
}

const MenuPage = () => {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBranches = async () => {
      const { data, error } = await supabase
        .from('branches')
        .select('id, name, menu_webview_url');
      
      if (error) {
        showError('Filiallar yüklənərkən xəta baş verdi: ' + error.message);
      } else {
        setBranches(data || []);
      }
      setLoading(false);
    };
    fetchBranches();
  }, []);

  const handleBranchSelect = (branchId: string) => {
    const branch = branches.find(b => b.id === branchId);
    setSelectedBranch(branch || null);
  };

  return (
    <div className="flex flex-col min-h-[calc(100vh-80px)] bg-black text-white p-4 md:p-8">
      <div className="w-full max-w-4xl mx-auto text-center">
        <BookOpen className="h-24 w-24 text-orange-400 mx-auto mb-6" />
        <h1 className="text-3xl font-bold mb-4 text-orange-400">Menyu</h1>
        <p className="text-muted-foreground text-lg mb-8">Zəhmət olmasa, menyunu görmək üçün filial seçin.</p>

        {loading ? (
          <div className="flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-orange-400" />
            <span className="ml-2">Filiallar yüklənir...</span>
          </div>
        ) : (
          <div className="w-full max-w-sm mx-auto mb-8">
            <Select onValueChange={handleBranchSelect}>
              <SelectTrigger className="w-full bg-gray-700 text-white border-gray-600">
                <SelectValue placeholder="Filial seçin" />
              </SelectTrigger>
              <SelectContent className="bg-gray-700 text-white border-gray-600">
                {branches.map((branch) => (
                  <SelectItem key={branch.id} value={branch.id}>
                    {branch.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      {selectedBranch && selectedBranch.menu_webview_url ? (
        <div className="w-full max-w-4xl mx-auto h-[180vh] bg-gray-800 rounded-lg shadow-lg overflow-hidden">
          <iframe
            src={selectedBranch.menu_webview_url}
            title={`${selectedBranch.name} Menu`}
            className="w-full h-full border-0"
          />
        </div>
      ) : (
        !loading && <p className="text-center text-gray-400 mt-4">Menyunu görmək üçün yuxarıdan bir filial seçin.</p>
      )}
    </div>
  );
};

export default MenuPage;