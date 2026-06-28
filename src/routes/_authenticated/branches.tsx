import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

export const Route = createFileRoute('/_authenticated/branches')({
  component: BranchesPage,
  errorComponent: ({ error }) => <div className="p-6 text-destructive">{error.message}</div>,
  notFoundComponent: () => <div className="p-6">Not found</div>,
});

type Branch = { id: string; code: string; name: string; name_ar: string | null; city: string | null; manager_name: string | null; is_active: boolean };

function BranchesPage() {
  const [rows, setRows] = useState<Branch[]>([]);
  const [form, setForm] = useState({ code: '', name: '', name_ar: '', city: '', manager_name: '' });

  const load = async () => {
    const { data } = await supabase.from('branches').select('*').order('created_at', { ascending: false });
    setRows((data as Branch[]) ?? []);
  };
  useEffect(() => { void load(); }, []);

  const create = async () => {
    if (!form.code || !form.name) return;
    const { data: u } = await supabase.auth.getUser();
    const { error } = await supabase.from('branches').insert({ ...form, created_by: u.user?.id });
    if (error) return toast.error(error.message);
    toast.success('تم إضافة الفرع');
    setForm({ code: '', name: '', name_ar: '', city: '', manager_name: '' });
    void load();
  };

  const toggle = async (id: string, active: boolean) => {
    await supabase.from('branches').update({ is_active: !active }).eq('id', id);
    void load();
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <h1 className="text-3xl font-bold">الفروع | Branches</h1>
      <Card className="p-4 grid md:grid-cols-6 gap-3">
        <Input placeholder="الكود" value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} />
        <Input placeholder="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
        <Input placeholder="الاسم بالعربية" value={form.name_ar} onChange={e => setForm({ ...form, name_ar: e.target.value })} />
        <Input placeholder="المدينة" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} />
        <Input placeholder="المدير" value={form.manager_name} onChange={e => setForm({ ...form, manager_name: e.target.value })} />
        <Button onClick={create}>إضافة</Button>
      </Card>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
        {rows.map(b => (
          <Card key={b.id} className="p-4 space-y-2">
            <div className="flex items-center justify-between">
              <div className="font-semibold">{b.name_ar || b.name}</div>
              <Badge variant={b.is_active ? 'default' : 'secondary'}>{b.is_active ? 'نشط' : 'متوقف'}</Badge>
            </div>
            <div className="text-sm text-muted-foreground">[{b.code}] {b.city}</div>
            {b.manager_name && <div className="text-sm">مدير: {b.manager_name}</div>}
            <Button size="sm" variant="outline" onClick={() => toggle(b.id, b.is_active)}>
              {b.is_active ? 'إيقاف' : 'تفعيل'}
            </Button>
          </Card>
        ))}
        {rows.length === 0 && <Card className="p-8 text-center text-muted-foreground col-span-full">لا توجد فروع بعد</Card>}
      </div>
    </div>
  );
}
