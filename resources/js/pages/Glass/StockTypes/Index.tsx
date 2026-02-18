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
    { title: 'Glass Stock', href: '/glass-stock-types' },
];

// Define the interfaces for the nested data
interface GlassType { id: number; name: string; }
interface GlassGrade { id: number; name: string; }

interface GlassStockType {
    id: number;
    name: string;
    thickness: number;
    cost_per_sq_ft: number;
    selling_price: number;
    glass_type: GlassType;  // Nested object
    glass_grade: GlassGrade; // Nested object
}

interface PageProps {
    flash?: { message?: string },
    glassStockTypes: GlassStockType[]
}

export default function Index() {
    const { glassStockTypes, flash } = usePage().props as PageProps;
    const { processing, delete: destroy } = useForm();

    const handleDelete = (id: number, name: string) => {
        if (confirm(`Delete stock type: ${name}?`)) {
            destroy(route("glass-stock-types.destroy", id));
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Glass Stock Types" />
            <div className='m-4'>
                <Link href={route('glass-stock-types.create')}><Button>Create Stock Type</Button></Link>
            </div>
            {flash?.message && (
                <Alert className='m-4'>
                    <Megaphone className="h-4 w-4" />
                    <AlertTitle>Notification!</AlertTitle>
                    <AlertDescription>{flash?.message}</AlertDescription>
                </Alert>
            )}
            {glassStockTypes.length > 0 && (
                <div className='m-4'>
                    <Table>
                        <TableCaption>A list of your defined glass stock.</TableCaption>
                        <TableHeader>
                            <TableRow>
                                <TableHead>ID</TableHead>
                                <TableHead>Name (Auto-generated)</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Grade</TableHead>
                                <TableHead>Thickness</TableHead>
                                <TableHead>Cost / sq.ft</TableHead>
                                <TableHead>Selling Price</TableHead>
                                <TableHead className="text-center">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {glassStockTypes.map((item) => (
                                <TableRow key={item.id}>
                                    <TableCell>{item.id}</TableCell>
                                    <TableCell>{item.name}</TableCell>
                                    <TableCell>{item.glass_type.name}</TableCell>
                                    <TableCell>{item.glass_grade.name}</TableCell>
                                    <TableCell>{item.thickness} mm</TableCell>
                                    <TableCell>${item.cost_per_sq_ft}</TableCell>
                                    <TableCell>${item.selling_price}</TableCell>
                                    <TableCell className="text-center space-x-2">
                                        <Link href={route('glass-stock-types.edit', item.id)}><Button className="bg-slate-600 hover:bg-slate-700">Edit</Button></Link>
                                        <Button disabled={processing} onClick={() => handleDelete(item.id, item.name)} className="bg-red-500 hover:bg-red-700">Delete</Button>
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