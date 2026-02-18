import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm, usePage } from '@inertiajs/react';
import { CircleAlert } from 'lucide-react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import React from 'react';

// --- INTERFACES ---
interface Customer { id: number; name: string; }
interface Sale {
    id: number;
    customer_id: number;
    total_amount: number;
    paid_amount: number;
    notes: string | null;
}
interface PageProps {
    sale: Sale;
    customers: Customer[];
    errors: Record<string, string>;
}

export default function Edit() {
    const { sale, customers } = usePage().props as PageProps;

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Sales', href: '/sales' },
        { title: `Sale #${sale.id}`, href: route('sales.show', sale.id) },
        { title: 'Edit', href: '#' },
    ];

    const { data, setData, put, processing, errors } = useForm({
        customer_id: String(sale.customer_id),
        paid_amount: sale.paid_amount,
        notes: sale.notes || '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('sales.update', sale.id));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit Sale #${sale.id}`} />
            <div className='w-8/12 p-4'>
                <h1 className='text-xl font-bold mb-4'>Edit Sale #{sale.id}</h1>
                <form onSubmit={handleSubmit} className='space-y-4'>
                    {/* Error Alert */}
                    {Object.keys(errors).length > 0 && (
                        <Alert variant="destructive">
                            <CircleAlert className="h-4 w-4" />
                            <AlertTitle>Errors!</AlertTitle>
                            <AlertDescription>
                                <ul>
                                    {Object.values(errors).map((message, i) => <li key={i}>{message}</li>)}
                                </ul>
                            </AlertDescription>
                        </Alert>
                    )}

                    <div className='gap-1.5'>
                        <Label>Total Amount</Label>
                        <Input value={`$${sale.total_amount.toFixed(2)}`} readOnly disabled className='bg-gray-100' />
                        <p className='text-sm text-gray-500'>Sale items cannot be edited.</p>
                    </div>

                    <div className='gap-1.5'>
                        <Label htmlFor="customer_id">Customer</Label>
                        <Select onValueChange={(value) => setData('customer_id', value)} value={data.customer_id}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select a customer" />
                            </SelectTrigger>
                            <SelectContent>
                                {customers.map(c => (
                                    <SelectItem key={c.id} value={String(c.id)}>
                                        {c.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    
                    <div className='gap-1.5'>
                        <Label htmlFor="paid_amount">Paid Amount</Label>
                        <Input 
                            type="number" 
                            step="0.01"
                            max={sale.total_amount}
                            value={data.paid_amount} 
                            onChange={(e) => setData('paid_amount', parseFloat(e.target.value) || 0)} 
                        />
                    </div>
                    
                    <div className='gap-1.5'>
                        <Label htmlFor="notes">Notes</Label>
                        <Textarea value={data.notes} onChange={(e) => setData('notes', e.target.value)} />
                    </div>

                    <Button disabled={processing} type="submit">Update Sale</Button>
                </form>
            </div>
        </AppLayout>
    );
}