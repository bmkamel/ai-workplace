import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

export const Route = createFileRoute('/_authenticated/fiscal-years')({
  component: FiscalYearsPage,
  errorComponent: ({ error }) => <div className="p-6 text-destructive">{error.message}</div>,
  notFoundComponent: () => <div className="p-6">Not found</div>,
});

type FY = { id: string; name: string; start_date: string; end_date: string; status: string; is_current: boolean };

function FiscalYearsPage() {
  const [rows, setRows] = useState<FY[]>([]);
  const [form, setForm] = useState({ name: '', start_date: '', end_date: '' });

  const load = async () => {
    const { data } = await supabase.from('fiscal_years').select('*').order('start_date', { ascending: false });
    setRows((data as FY[]) ?? []);
  };
  useEffect(() => { void load(); }, []);

  const create = async () => {
    if (!form.name || !form.start_date || !form.end_date) return;
    const { data: u } = await supabase.auth.getUser();
    const { error } = await supabase.from('fiscal_years').insert({ ...form, created_by: u.user?.id });
    if (error) return toast.error(error.message);
    // auto-generate 12 monthly periods
    const { data: fy } = await supabase.from('fiscal_years').select('id').eq('name', form.name).order('created_at', { ascending: false }).limit(1).single();
    if (fy) {
      const start = new Date(form.start_date);
      const periods = Array.from({ length: 12 }, (_, i) => {
        const s = new Date(start); s.setMonth(start.getMonth() + i);
        const e = new Date(s); e.setMonth(s.getMonth() + 1); e.setDate(0);
        return {
          fiscal_year_id: fy.id,
          period_number: i + 1,
          name: `P${i + 1} - ${s.toLocaleString('en', { month: 'short' })}`,
          start_date: s.toISOString().slice(0, 10),
          end_date: e.toISOString().slice(0, 10),
        };
      });
      await supabase.from('accounting_periods').insert(periods);
    }
    toast.success('تم إنشاء السنة المالية + 12 فترة');
    setForm({ name: '', start_date: '', end_date: '' });
    void load();
  };

  const setStatus = async (id: string, status: string) => {
    await supabase.from('fiscal_years').update({ status }).eq('id', id);
    void load();
  };

  const setCurrent = async (id: string) => {
    await supabase.from('fiscal_years').update({ is_current: false }).neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('fiscal_years').update({ is_current: true }).eq('id', id);
    void load();
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <h1 className="text-3xl font-bold">السنوات المالية | Fiscal Years</h1>
      <Card className="p-4 grid md:grid-cols-4 gap-3">
        <Input placeholder="الاسم (FY2026)" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
        <Input type="date" value={form.start_date} onChange={e => setForm({ ...form, start_date: e.target.value })} />
        <Input type="date" value={form.end_date} onChange={e => setForm({ ...form, end_date: e.target.value })} />
        <Button onClick={create}>إنشاء + 12 فترة</Button>
      </Card>
      <div className="grid gap-3">
        {rows.map(r => (
          <Card key={r.id} className="p-4 flex flex-wrap items-center gap-3 justify-between">
            <div>
              <div className="font-semibold flex items-center gap-2">
                {r.name}
                {r.is_current && <Badge>الحالية</Badge>}
                <Badge variant={r.status === 'open' ? 'default' : 'secondary'}>{r.status}</Badge>
              </div>
              <div className="text-sm text-muted-foreground">{r.start_date} → {r.end_date}</div>
            </div>
            <div className="flex gap-2">
              {!r.is_current && <Button variant="outline" size="sm" onClick={() => setCurrent(r.id)}>تعيين كحالية</Button>}
              {r.status === 'open' && <Button variant="outline" size="sm" onClick={() => setStatus(r.id, 'closed')}>إغلاق</Button>}
              {r.status === 'closed' && <Button variant="destructive" size="sm" onClick={() => setStatus(r.id, 'locked')}>قفل نهائي</Button>}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
