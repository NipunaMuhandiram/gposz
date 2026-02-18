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
        title: 'Customers',
        href: '/customers',
    },
];

// Define the Customer interface
interface Customer {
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
    customers: Customer[] // Changed
}

export default function Index() {

    const { customers, flash } = usePage().props as PageProps; // Changed

    const {processing, delete: destroy} = useForm();

    const handleDelete = (id: number, name: string) => {
        if(confirm(`Do you want to delete customer: ${id}. ${name}?`)){ // Changed
            destroy(route("customers.destroy", id)); // Changed
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Customers" />
            <div className='m-4'>
                <Link href={route('customers.create')}><Button>Create a Customer</Button></Link> {/* Changed */}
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
            {customers.length > 0 && (
                <div className='m-4'>
                    <Table>
                        <TableCaption>A list of your customers.</TableCaption> {/* Changed */}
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
                            {customers.map((customer) => ( // Changed
                                <TableRow key={customer.id}>
                                    <TableCell className="font-medium">{customer.id}</TableCell>
                                    <TableCell>{customer.name}</TableCell>
                                    <TableCell>{customer.phone}</TableCell>
                                    <TableCell>{customer.email}</TableCell>
                                    <TableCell>{customer.address}</TableCell>
                                    <TableCell className="text-center space-x-2">
                                        <Link href={route('customers.edit', customer.id)}><Button className="bg-slate-600 hover:bg-slate-700">Edit</Button></Link> {/* Changed */}
                                        <Button disabled={processing} onClick={() => handleDelete(customer.id, customer.name)} className="bg-red-500 hover:bg-red-700">Delete</Button>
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