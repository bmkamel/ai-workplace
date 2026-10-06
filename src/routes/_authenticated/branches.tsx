import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { useLang } from '@/i18n/LanguageProvider';

export const Route = createFileRoute('/_authenticated/branches')({
  component: BranchesPage,
  errorComponent: ({ error }) => <div className="p-6 text-destructive">{(error as Error).message}</div>,
  notFoundComponent: () => <div className="p-6">Not found</div>,
});

type Branch = { id: string; code: string; name: string; name_ar: string | null; city: string | null; manager_name: string | null; is_active: boolean };

const COPY = {
  ar: {
    title: 'الفروع', code: 'الكود', nameEn: 'الاسم بالإنجليزية', nameAr: 'الاسم بالعربية',
    city: 'المدينة', manager: 'المدير', add: 'إضافة', added: 'تم إضافة الفرع',
    active: 'نشط', inactive: 'متوقف', mgr: 'مدير:',
    disable: 'إيقاف', enable: 'تفعيل', empty: 'لا توجد فروع بعد',
  },
  en: {
    title: 'Branches', code: 'Code', nameEn: 'Name', nameAr: 'Name (Arabic)',
    city: 'City', manager: 'Manager', add: 'Add', added: 'Branch added',
    active: 'Active', inactive: 'Inactive', mgr: 'Manager:',
    disable: 'Disable', enable: 'Enable', empty: 'No branches yet',
  },
};

function BranchesPage() {
  const { lang, dir } = useLang();
  const c = COPY[lang];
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
    toast.success(c.added);
    setForm({ code: '', name: '', name_ar: '', city: '', manager_name: '' });
    void load();
  };

  const toggle = async (id: string, active: boolean) => {
    await supabase.from('branches').update({ is_active: !active }).eq('id', id);
    void load();
  };

  return (
    <div className="container mx-auto p-6 space-y-6" dir={dir}>
      <h1 className="text-3xl font-bold">{c.title}</h1>
      <Card className="p-4 grid md:grid-cols-6 gap-3">
        <Input placeholder={c.code} value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} />
        <Input placeholder={c.nameEn} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
        <Input placeholder={c.nameAr} value={form.name_ar} onChange={e => setForm({ ...form, name_ar: e.target.value })} />
        <Input placeholder={c.city} value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} />
        <Input placeholder={c.manager} value={form.manager_name} onChange={e => setForm({ ...form, manager_name: e.target.value })} />
        <Button onClick={create}>{c.add}</Button>
      </Card>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
        {rows.map(b => (
          <Card key={b.id} className="p-4 space-y-2">
            <div className="flex items-center justify-between">
              <div className="font-semibold">{lang === 'ar' ? (b.name_ar || b.name) : (b.name || b.name_ar)}</div>
              <Badge variant={b.is_active ? 'default' : 'secondary'}>{b.is_active ? c.active : c.inactive}</Badge>
            </div>
            <div className="text-sm text-muted-foreground">[{b.code}] {b.city}</div>
            {b.manager_name && <div className="text-sm">{c.mgr} {b.manager_name}</div>}
            <Button size="sm" variant="outline" onClick={() => toggle(b.id, b.is_active)}>
              {b.is_active ? c.disable : c.enable}
            </Button>
          </Card>
        ))}
        {rows.length === 0 && <Card className="p-8 text-center text-muted-foreground col-span-full">{c.empty}</Card>}
      </div>
    </div>
  );
}
