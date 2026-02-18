import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Megaphone, Trash, Eye } from 'lucide-react';
import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Sales History',
        href: '/sales',
    },
];

// Define the interfaces for the data from the controller
interface Customer {
    name: string;
}
interface User {
    name: string;
}
interface Sale {
    id: number;
    invoice_number: number | null; // Added
    customer: Customer | null;
    walk_in_name?: string;
    walk_in_mobile?: string;
    user: User | null;
    total_amount: number;
    status: string;
    created_at: string;
}

interface PageProps {
    flash?: {
        message?: string;
        error?: string; // For deletion errors
    },
    sales: Sale[]
}

export default function Index() {
    const { sales, flash } = usePage().props as PageProps;
    const { processing, delete: destroy } = useForm();

    const handleDelete = (id: number) => {
        if (confirm(`Are you sure you want to delete Sale #${id}? This will restock the inventory.`)) {
            destroy(route("sales.destroy", id), {
                preserveScroll: true,
            });
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Sales History" />

            <div className='m-4'>
                {/* Flash Messages */}
                {flash?.message && (
                    <Alert className='mb-4'>
                        <Megaphone className="h-4 w-4" />
                        <AlertTitle>Notification</AlertTitle>
                        <AlertDescription>{flash?.message}</AlertDescription>
                    </Alert>
                )}
                {flash?.error && (
                    <Alert variant="destructive" className='mb-4'>
                        <Megaphone className="h-4 w-4" />
                        <AlertTitle>Error</AlertTitle>
                        <AlertDescription>{flash?.error}</AlertDescription>
                    </Alert>
                )}
            </div>

            {sales.length > 0 ? (
                <div className='m-4'>
                    <Table>
                        <TableCaption>A list of all completed sales.</TableCaption>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[120px]">Invoice #</TableHead>
                                <TableHead>Customer</TableHead>
                                <TableHead>Cashier</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Total</TableHead>
                                <TableHead className="text-center">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {sales.map((sale) => (
                                <TableRow key={sale.id}>
                                    <TableCell className="font-medium">
                                        {sale.invoice_number ? `#${sale.invoice_number}` : <span className="text-amber-500 italic text-xs">Held (Ref #{sale.id})</span>}
                                    </TableCell>
                                    <TableCell>{sale.customer?.name || sale.walk_in_name || 'Walk-in Customer'}</TableCell>
                                    <TableCell>{sale.user?.name || 'N/A'}</TableCell>
                                    <TableCell>{new Date(sale.created_at).toLocaleDateString()}</TableCell>
                                    <TableCell>
                                        <Badge variant={
                                            sale.status === 'paid' ? 'default' : (sale.status === 'partial' ? 'outline' : 'destructive')
                                        }>
                                            {sale.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>${sale.total_amount.toFixed(2)}</TableCell>
                                    <TableCell className="text-center space-x-2">
                                        <Link href={route('sales.show', sale.id)}>
                                            <Button variant="outline" size="icon" title="View Details">
                                                <Eye className="h-4 w-4" />
                                            </Button>
                                        </Link>
                                        <Button
                                            disabled={processing}
                                            onClick={() => handleDelete(sale.id)}
                                            variant="destructive"
                                            size="icon"
                                            title="Delete & Restock"
                                        >
                                            <Trash className="h-4 w-4" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            ) : (
                <div className='m-4'>
                    <p>No sales have been made yet.</p>
                </div>
            )}
        </AppLayout>
    );
}