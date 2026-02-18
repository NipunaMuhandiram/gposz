import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Megaphone } from 'lucide-react';

import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Suppliers',
        href: '/suppliers',
    },
];

// Define the Supplier interface
interface Supplier {
    id: number;
    name: string;
    phone: string;
    email: string;
    address: string;
}

interface PageProps {
    flash?: {
        message?: string
    },
    suppliers: Supplier[] // Changed from products
}

export default function Index() {

    const { suppliers, flash } = usePage().props as PageProps; // Changed from products

    const {processing, delete: destroy} = useForm();

    const handleDelete = (id: number, name: string) => {
        if(confirm(`Do you want to delete supplier: ${id}. ${name}?`)){
            destroy(route("suppliers.destroy", id)); // Changed route
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Suppliers" />
            <div className='m-4'>
                <Link href={route('suppliers.create')}><Button>Create a Supplier</Button></Link>
            </div>
            <div className='m-4'>
                <div>
                    {flash?.message && (
                        <Alert>
                            <Megaphone className="h-4 w-4" />
                            <AlertTitle>Notification!</AlertTitle>
                            <AlertDescription>
                                {flash?.message}
                            </AlertDescription>
                        </Alert>
                    )}
                </div>
            </div>
            {suppliers.length > 0 && (
                <div className='m-4'>
                    <Table>
                        <TableCaption>A list of your suppliers.</TableCaption>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[100px]">ID</TableHead>
                                <TableHead>Name</TableHead>
                                <TableHead>Phone</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead>Address</TableHead>
                                <TableHead className="text-center">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {suppliers.map((supplier) => (
                                <TableRow key={supplier.id}>
                                    <TableCell className="font-medium">{supplier.id}</TableCell>
                                    <TableCell>{supplier.name}</TableCell>
                                    <TableCell>{supplier.phone}</TableCell>
                                    <TableCell>{supplier.email}</TableCell>
                                    <TableCell>{supplier.address}</TableCell>
                                    <TableCell className="text-center space-x-2">
                                        <Link href={route('suppliers.edit', supplier.id)}><Button className="bg-slate-600 hover:bg-slate-700">Edit</Button></Link>
                                        <Button disabled={processing} onClick={() => handleDelete(supplier.id, supplier.name)} className="bg-red-500 hover:bg-red-700">Delete</Button>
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