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
} from "@/components/ui/table";

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Glass Types', href: '/glass-types' },
];

interface GlassType {
    id: number;
    name: string;
    description?: string;
}

interface PageProps {
    flash?: { message?: string };
    glassTypes: GlassType[];
}

export default function Index() {
    const { glassTypes, flash = {} } = usePage().props as PageProps;
    const { processing, delete: destroy } = useForm();

    const handleDelete = (id: number, name: string) => {
        if (confirm(`Delete glass type: ${name}?`)) {
            destroy(route("glass-types.destroy", id));
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Glass Types" />

            <div className="m-4">
                <Link href={route('glass-types.create')}>
                    <Button>Create Glass Type</Button>
                </Link>
            </div>

            {flash?.message && (
                <Alert className="m-4">
                    <Megaphone className="h-4 w-4" />
                    <AlertTitle>Notification!</AlertTitle>
                    <AlertDescription>{flash.message}</AlertDescription>
                </Alert>
            )}

            {glassTypes.length > 0 && (
                <div className="m-4">
                    <Table>
                        <TableCaption>List of all glass types.</TableCaption>
                        <TableHeader>
                            <TableRow>
                                <TableHead>ID</TableHead>
                                <TableHead>Name</TableHead>
                                <TableHead>Description</TableHead>
                                <TableHead className="text-center">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {glassTypes.map((type) => (
                                <TableRow key={type.id}>
                                    <TableCell>{type.id}</TableCell>
                                    <TableCell>{type.name}</TableCell>
                                    <TableCell>{type.description || '-'}</TableCell>
                                    <TableCell className="text-center space-x-2">
                                        <Link href={route('glass-types.edit', type.id)}>
                                            <Button className="bg-slate-600 hover:bg-slate-700">Edit</Button>
                                        </Link>
                                        <Button
                                            disabled={processing}
                                            onClick={() => handleDelete(type.id, type.name)}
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
