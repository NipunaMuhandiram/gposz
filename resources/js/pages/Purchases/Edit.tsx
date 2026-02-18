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
interface Supplier { id: number; name: string; }
interface Purchase {
    id: number;
    supplier_id: number;
    total_amount: number;
    paid_amount: number;
    notes: string | null;
    invoice_number: string | null;
    payment_due_date: string | null;
    invoice_path: string | null;
    purchase_date: string; // Will be 'YYYY-MM-DD'
}
interface PageProps {
    purchase: Purchase;
    suppliers: Supplier[];
    errors: Record<string, string>;
}

export default function Edit() {
    const { purchase, suppliers } = usePage().props as PageProps;

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Purchases', href: '/purchases' },
        { title: `Purchase #${purchase.id}`, href: '#' }, // We don't have a 'show' page for purchases yet
        { title: 'Edit', href: '#' },
    ];

    const { data, setData, post, processing, errors } = useForm({
        _method: 'PUT',
        supplier_id: String(purchase.supplier_id),
        purchase_date: purchase.purchase_date.split('T')[0], // Format as YYYY-MM-DD
        invoice_number: purchase.invoice_number || '',
        paid_amount: purchase.paid_amount,
        notes: purchase.notes || '',
        payment_due_date: purchase.payment_due_date ? purchase.payment_due_date.split('T')[0] : '',
        invoice_file: null as File | null,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('purchases.update', purchase.id));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit Purchase #${purchase.id}`} />
            <div className='w-8/1G2 p-4'>
                <h1 className='text-xl font-bold mb-4'>Edit Purchase #{purchase.id}</h1>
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
                        <Input value={`$${purchase.total_amount.toFixed(2)}`} readOnly disabled className='bg-gray-100' />
                        <p className='text-sm text-gray-500'>Purchased items cannot be edited.</p>
                    </div>

                    <div className='gap-1.5'>
                        <Label htmlFor="supplier_id">Supplier</Label>
                        <Select onValueChange={(value) => setData('supplier_id', value)} value={data.supplier_id}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select a supplier" />
                            </SelectTrigger>
                            <SelectContent>
                                {suppliers.map(s => (
                                    <SelectItem key={s.id} value={String(s.id)}>
                                        {s.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className='gap-1.5'>
                        <Label htmlFor="purchase_date">Purchase Date</Label>
                        <Input
                            type="date"
                            value={data.purchase_date}
                            onChange={(e) => setData('purchase_date', e.target.value)}
                        />
                    </div>

                    <div className='gap-1.5'>
                        <Label htmlFor="invoice_number">Invoice #</Label>
                        <Input
                            type="text"
                            value={data.invoice_number}
                            onChange={(e) => setData('invoice_number', e.target.value)}
                        />
                    </div>

                    <div className='gap-1.5'>
                        <Label htmlFor="paid_amount">Paid Amount</Label>
                        <Input
                            type="number"
                            step="0.01"
                            max={purchase.total_amount}
                            value={data.paid_amount}
                            onChange={(e) => setData('paid_amount', parseFloat(e.target.value) || 0)}
                        />
                    </div>

                    {/* Payment Due Date */}
                    {data.paid_amount < purchase.total_amount && (
                        <div className='gap-1.5'>
                            <Label htmlFor="payment_due_date" className="flex items-center gap-2">
                                Payment Due Date <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                id="payment_due_date"
                                type="date"
                                value={data.payment_due_date}
                                onChange={(e) => setData('payment_due_date', e.target.value)}
                                required
                            />
                        </div>
                    )}

                    {/* Invoice Upload */}
                    <div className='gap-1.5'>
                        <div className="flex justify-between items-center">
                            <Label htmlFor="invoice_file">Upload Invoice</Label>
                            {purchase.invoice_path && (
                                <a
                                    href={`/storage/${purchase.invoice_path}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-sm text-blue-600 hover:underline flex items-center gap-1"
                                >
                                    View Current Invoice
                                </a>
                            )}
                        </div>
                        <Input
                            id="invoice_file"
                            type="file"
                            onChange={(e) => setData('invoice_file', e.target.files ? e.target.files[0] : null)}
                            className="file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
                        />
                        <p className='text-xs text-gray-500'>Upload a new file to replace the existing one.</p>
                    </div>

                    <div className='gap-1.5'>
                        <Label htmlFor="notes">Notes</Label>
                        <Textarea value={data.notes} onChange={(e) => setData('notes', e.target.value)} />
                    </div>

                    <Button disabled={processing} type="submit">Update Purchase</Button>
                </form>
            </div>
        </AppLayout>
    );
}