import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Calendar } from '@/components/ui/calendar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { showSuccess, showError } from '@/utils/toast';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { CalendarDays, Loader2 } from 'lucide-react';

interface Table {
  id: string;
  name: string;
  type: 'table' | 'kabinet';
  capacity: number;
  is_available: boolean;
  min_reservation_amount: number | null;
  hall_number: number | null;
}

interface Branch {
  id: string;
  name: string;
}

interface Hall {
  id: string;
  branch_id: string;
  hall_number: number;
  name: string;
  map_image_url: string | null;
}

const ReservationsPage = () => {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [selectedBranchId, setSelectedBranchId] = useState<string | undefined>(undefined);
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [time, setTime] = useState<string | undefined>(undefined);
  const [tables, setTables] = useState<Table[]>([]);
  const [halls, setHalls] = useState<Hall[]>([]);
  const [selectedHallNumber, setSelectedHallNumber] = useState<number | null>(null);
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [loadingBranches, setLoadingBranches] = useState(true);
  const [loadingBranchDetails, setLoadingBranchDetails] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const timeSlots = [
    "10:00", "11:00", "12:00", "13:00", "14:00", "15:00",
    "16:00", "17:00", "18:00", "19:00", "20:00", "21:00", "22:00"
  ];

  useEffect(() => {
    const fetchBranches = async () => {
      setLoadingBranches(true);
      const { data, error } = await supabase.from('branches').select('id, name');
      if (error) {
        showError('Filiallar yüklənərkən xəta baş verdi: ' + error.message);
      } else {
        setBranches(data || []);
      }
      setLoadingBranches(false);
    };
    fetchBranches();
  }, []);

  useEffect(() => {
    const fetchBranchData = async () => {
      if (!selectedBranchId) return;
      setLoadingBranchDetails(true);
      setTables([]);
      setHalls([]);
      setSelectedHallNumber(null);
      setSelectedTableId(null);

      const { data: hallsData, error: hallsError } = await supabase
        .from('branch_halls')
        .select('*')
        .eq('branch_id', selectedBranchId)
        .order('hall_number');

      if (hallsError) {
        showError('Zal məlumatları yüklənərkən xəta baş verdi: ' + hallsError.message);
      } else {
        setHalls(hallsData || []);
        if (hallsData && hallsData.length > 0) {
          setSelectedHallNumber(hallsData[0].hall_number);
        }
      }

      const { data: tablesData, error: tablesError } = await supabase
        .from('tables')
        .select('id, name, type, capacity, min_reservation_amount, hall_number')
        .eq('branch_id', selectedBranchId);

      if (tablesError) {
        showError('Masalar yüklənərkən xəta baş verdi: ' + tablesError.message);
      } else {
        setTables(tablesData.map(t => ({ ...t, is_available: true })));
      }

      setLoadingBranchDetails(false);
    };

    fetchBranchData();
  }, [selectedBranchId]);

  useEffect(() => {
    const checkTableAvailability = async () => {
      if (!date || !time || !selectedBranchId || tables.length === 0) return;

      const formattedDate = format(date, 'yyyy-MM-dd');
      
      const { data: reservedTableNames, error } = await supabase
        .rpc('get_reserved_tables', {
          branch_id_param: selectedBranchId,
          reservation_date_param: formattedDate,
          reservation_time_param: time
        });

      if (error) {
        showError('Rezervasiyalar yoxlanılarkən xəta baş verdi: ' + error.message);
        return;
      }

      const reservedSet = new Set(reservedTableNames);
      setTables(prevTables =>
        prevTables.map(table => ({
          ...table,
          is_available: !reservedSet.has(table.name),
        }))
      );
      setSelectedTableId(null);
    };

    checkTableAvailability();
  }, [date, time, selectedBranchId, tables.length]);

  const handleTableSelect = (tableId: string) => {
    setSelectedTableId(tableId);
  };

  const handleConfirmReservation = async () => {
    if (!selectedTableId || !date || !time || !selectedBranchId) {
      showError('Zəhmət olmasa, masa, tarix və saat seçin.');
      return;
    }
    if (!guestName || !guestPhone) {
      showError('Zəhmət olmasa, adınızı və telefon nömrənizi daxil edin.');
      return;
    }

    setIsSubmitting(true);
    const selectedTable = tables.find(t => t.id === selectedTableId);
    if (!selectedTable) {
      showError('Seçilmiş masa tapılmadı.');
      setIsSubmitting(false);
      return;
    }

    const { error } = await supabase.from('reservations').insert({
      user_id: null,
      branch_id: selectedBranchId,
      reservation_date: format(date, 'yyyy-MM-dd'),
      reservation_time: time,
      number_of_guests: selectedTable.capacity,
      table_number: selectedTable.name,
      status: 'pending',
      guest_name: guestName,
      guest_phone: guestPhone,
    });

    if (error) {
      showError('Rezervasiya zamanı xəta baş verdi: ' + error.message);
    } else {
      showSuccess('Rezervasiyanız uğurla göndərildi! Təsdiq gözlənilir.');
      setSelectedTableId(null);
      setGuestName('');
      setGuestPhone('');
    }
    setIsSubmitting(false);
  };

  const selectedBranch = branches.find(b => b.id === selectedBranchId);
  const currentHall = halls.find(h => h.hall_number === selectedHallNumber);
  const visibleTables = tables.filter(t => t.hall_number === selectedHallNumber);
  const currentSelectedTable = tables.find(t => t.id === selectedTableId);

  return (
    <div className="p-4 md:p-8 bg-black min-h-[calc(100vh-80px)] text-white">
      <div className="w-full max-w-4xl mx-auto text-center">
        <CalendarDays className="h-24 w-24 text-orange-400 mx-auto mb-6" />
        <h1 className="text-3xl font-bold mb-4 text-orange-400">Rezervasiya</h1>
        <p className="text-muted-foreground text-lg mb-8">Zəhmət olmasa, filial seçərək rezervasiya edin.</p>

        {loadingBranches ? (
          <div className="flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-orange-400" />
            <span className="ml-2">Filiallar yüklənir...</span>
          </div>
        ) : (
          <div className="w-full max-w-sm mx-auto mb-8">
            <Select onValueChange={setSelectedBranchId} value={selectedBranchId}>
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

      {selectedBranchId && (
        loadingBranchDetails ? (
          <div className="flex items-center justify-center mt-8">
            <Loader2 className="h-8 w-8 animate-spin text-orange-400" />
            <span className="ml-2">Filial məlumatları yüklənir...</span>
          </div>
        ) : (
          <>
            {halls.length > 1 && (
              <div className="max-w-xs mx-auto mb-8">
                <h3 className="text-lg font-semibold mb-2 text-center text-orange-400">Zal seçin</h3>
                <Select onValueChange={(value) => setSelectedHallNumber(Number(value))} value={String(selectedHallNumber)}>
                  <SelectTrigger className="w-full bg-gray-700 text-white border-gray-600">
                    <SelectValue placeholder="Zal seçin" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-700 text-white border-gray-600">
                    {halls.map(hall => (
                      <SelectItem key={hall.id} value={String(hall.hall_number)}>{hall.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {currentHall ? (
              <div className="max-w-5xl mx-auto mb-8">
                <div className="relative w-full bg-gray-900 rounded-lg overflow-hidden shadow-lg border border-gray-700">
                  {currentHall.map_image_url ? (
                    <img src={currentHall.map_image_url} alt={`${selectedBranch?.name} ${currentHall.name} masa planı`} className="w-full h-auto" />
                  ) : (
                    <div className="w-full h-96 flex items-center justify-center"><p>Masa planı mövcud deyil.</p></div>
                  )}
                </div>
              </div>
            ) : (
              !loadingBranchDetails && <p className="text-center text-gray-400 mt-4">Bu filial üçün zal planı tapılmadı.</p>
            )}

            <div className="max-w-3xl mx-auto bg-gray-800 p-6 rounded-lg shadow-lg mb-8">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold mb-2 text-orange-400">Tarix seçin</h3>
                  <Calendar mode="single" selected={date} onSelect={setDate} initialFocus className="rounded-md border bg-gray-700 text-white" classNames={{ day_selected: "bg-orange-500 text-black hover:bg-orange-600 hover:text-black focus:bg-orange-500 focus:text-black", day_today: "bg-gray-600 text-white", day_range_middle: "aria-selected:bg-orange-500 aria-selected:text-black", day_range_end: "aria-selected:bg-orange-500 aria-selected:text-black", day_range_start: "aria-selected:bg-orange-500 aria-selected:text-black", head_row: "flex", row: "flex w-full mt-2", cell: "h-9 w-9 text-center text-sm p-0 relative [&:has([aria-selected].range-end)]:rounded-r-md [&:has([aria-selected].range-start)]:rounded-l-md [&:has([aria-selected])]:bg-gray-600 first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20", day: cn("h-9 w-9 p-0 font-normal aria-selected:opacity-100"), day_hidden: "invisible", day_outside: "text-muted-foreground opacity-50", day_disabled: "text-muted-foreground opacity-50 cursor-not-allowed", month: "space-y-4", caption: "flex justify-center pt-1 relative items-center", caption_label: "text-sm font-medium text-white", nav: "space-x-1 flex items-center", nav_button: cn("h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100"), nav_button_previous: "absolute left-1", nav_button_next: "absolute right-1", table: "w-full border-collapse space-y-1", head_cell: "text-muted-foreground rounded-md w-9 font-normal text-[0.8rem]" }} />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold mb-2 text-orange-400">Saat seçin</h3>
                  <Select onValueChange={setTime} value={time}>
                    <SelectTrigger className="w-full bg-gray-700 text-white border-gray-600"><SelectValue placeholder="Saat seçin" /></SelectTrigger>
                    <SelectContent className="bg-gray-700 text-white border-gray-600">{timeSlots.map((slot) => (<SelectItem key={slot} value={slot}>{slot}</SelectItem>))}</SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {date && time ? (
              <div className="max-w-md mx-auto">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="guestName" className="text-orange-400">Ad və Soyad</Label>
                    <Input id="guestName" value={guestName} onChange={(e) => setGuestName(e.target.value)} placeholder="Adınız və Soyadınız" className="bg-gray-700 border-gray-600" />
                  </div>
                  <div>
                    <Label htmlFor="guestPhone" className="text-orange-400">Telefon Nömrəsi</Label>
                    <Input id="guestPhone" value={guestPhone} onChange={(e) => setGuestPhone(e.target.value)} placeholder="Əlaqə nömrəniz" className="bg-gray-700 border-gray-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold mb-2 text-orange-400">Masa seçin</h3>
                    <Select onValueChange={handleTableSelect} value={selectedTableId || undefined}>
                      <SelectTrigger className="w-full bg-gray-700 text-white border-gray-600">
                        <SelectValue placeholder="Mövcud masalardan birini seçin" />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-700 text-white border-gray-600">
                        {visibleTables.length > 0 ? (
                          <>
                            {visibleTables.filter(t => t.is_available).sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true })).map(table => (
                              <SelectItem key={table.id} value={table.id}>
                                {`${table.name} (${table.capacity} nəfər)`}
                              </SelectItem>
                            ))}
                            {visibleTables.filter(t => !t.is_available).sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true })).map(table => (
                              <SelectItem key={table.id} value={table.id} disabled>
                                {`${table.name} (${table.capacity} nəfər) - Məşğuldur`}
                              </SelectItem>
                            ))}
                          </>
                        ) : (
                          <div className="p-4 text-center text-gray-400">Bu zal üçün masa tapılmadı.</div>
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {currentSelectedTable && currentSelectedTable.min_reservation_amount !== null && currentSelectedTable.min_reservation_amount > 0 && (
                  <p className="text-center text-lg text-orange-300 mt-6">Seçilmiş masa üçün minimum rezervasiya məbləği: {currentSelectedTable.min_reservation_amount} AZN</p>
                )}
                <div className="mt-10 text-center">
                  <Button onClick={handleConfirmReservation} disabled={!selectedTableId || isSubmitting} className="w-full md:w-auto px-8 py-3 bg-orange-500 hover:bg-orange-600 text-black text-lg font-semibold">
                    {isSubmitting ? 'Rezervasiya edilir...' : 'Rezervasiyanı təsdiqlə'}
                  </Button>
                </div>
              </div>
            ) : (
              <p className="text-center text-gray-400 mt-10">Zəhmət olmasa, rezervasiyanı tamamlamaq üçün tarix və saat seçin.</p>
            )}
          </>
        )
      )}
    </div>
  );
};

export default ReservationsPage;