import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm, usePage, router } from '@inertiajs/react';
import { Megaphone, CheckCircle } from 'lucide-react';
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
        title: 'Purchases',
        href: '/purchases',
    },
];

// --- Interfaces ---
interface Supplier {
    id: number;
    name: string;
}

interface Purchase {
    id: number;
    supplier: Supplier;
    total_amount: number;
    status: string;
    purchase_date: string;
}

interface PageProps {
    flash?: {
        message?: string;
    };
    purchases: Purchase[];
}

// --- Component ---
export default function Index() {

    const { purchases, flash } = usePage().props as PageProps;

    const { processing, delete: destroy } = useForm();

    const handleDelete = (id: number) => {
        if (confirm(`Do you want to delete purchase ID: ${id}?`)) {
            destroy(route("purchases.destroy", id));
        }
    };

    const handleComplete = (id: number) => {
        if (confirm(`Are you sure you want to mark purchase ID: ${id} as fully paid?`)) {
            router.put(route('purchases.complete', id));
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Purchases" />


            <div className='m-4'>
                <Link href={route('purchases.create')}>
                    <Button>Create a Purchase</Button>
                </Link>
            </div>

            <div className='m-4'>
                {flash?.message && (
                    <Alert>
                        <Megaphone className="h-4 w-4" />
                        <AlertTitle>Notification!</AlertTitle>
                        <AlertDescription>
                            {flash.message}
                        </AlertDescription>
                    </Alert>
                )}
            </div>

            {purchases.length > 0 && (
                <div className='m-4'>
                    <Table>
                        <TableCaption>A list of your purchases.</TableCaption>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[100px]">ID</TableHead>
                                <TableHead>Supplier</TableHead>
                                <TableHead>Total Amount</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Purchase Date</TableHead>
                                <TableHead className="text-center">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {purchases.map((purchase) => (
                                <TableRow key={purchase.id}>
                                    <TableCell className="font-medium">{purchase.id}</TableCell>
                                    <TableCell>{purchase.supplier?.name ?? 'N/A'}</TableCell>
                                    <TableCell>{purchase.total_amount.toFixed(2)}</TableCell>
                                    <TableCell>{purchase.status}</TableCell>
                                    <TableCell>{purchase.purchase_date}</TableCell>
                                    <TableCell className="text-center space-x-2">
                                        {(purchase.status === 'partial' || purchase.status === 'unpaid') && (
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                title="Mark as Completed"
                                                onClick={() => handleComplete(purchase.id)}
                                                className="border-green-500 text-green-600 hover:bg-green-50"
                                            >
                                                <CheckCircle className="h-4 w-4" />
                                            </Button>
                                        )}
                                        <Link href={route('purchases.edit', purchase.id)}>
                                            <Button className="bg-slate-600 hover:bg-slate-700">Edit</Button>
                                        </Link>
                                        <Button
                                            disabled={processing}
                                            onClick={() => handleDelete(purchase.id)}
                                            className="bg-red-500 hover:bg-red-700"
                                        >
                                            Delete
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            )}
        </AppLayout>
    );
}
