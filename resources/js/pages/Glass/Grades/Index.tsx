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
    { title: 'Glass Grades', href: '/glass-grades' },
];

interface GlassGrade {
    id: number;
    name: string;
    price_multiplier: number;
    description?: string;
}

interface PageProps {
    flash?: { message?: string };
    glassGrades: GlassGrade[];
}

export default function Index() {
    const { glassGrades, flash = {} } = usePage().props as PageProps;
    const { processing, delete: destroy } = useForm();

    const handleDelete = (id: number, grade: string) => {
        if (confirm(`Delete grade ${grade}?`)) {
            destroy(route("glass-grades.destroy", id));
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Glass Grades" />
            <div className="m-4">
                <Link href={route('glass-grades.create')}>
                    <Button>Create Glass Grade</Button>
                </Link>
            </div>

            {flash?.message && (
                <Alert className="m-4">
                    <Megaphone className="h-4 w-4" />
                    <AlertTitle>Notification!</AlertTitle>
                    <AlertDescription>{flash.message}</AlertDescription>
                </Alert>
            )}

            {glassGrades.length > 0 && (
                <div className="m-4">
                    <Table>
                        <TableCaption>List of glass grades.</TableCaption>
                        <TableHeader>
                            <TableRow>
                                <TableHead>ID</TableHead>
                                <TableHead>Grade</TableHead>
                                <TableHead>Multiplier</TableHead>
                                <TableHead>Description</TableHead>
                                <TableHead className="text-center">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {glassGrades.map((grade) => (
                                <TableRow key={grade.id}>
                                    <TableCell>{grade.id}</TableCell>
                                    <TableCell>{grade.name}</TableCell>
                                    <TableCell>{grade.price_multiplier}</TableCell>
                                    <TableCell>{grade.description || '-'}</TableCell>
                                    <TableCell className="text-center space-x-2">
                                        <Link href={route('glass-grades.edit', grade.id)}>
                                            <Button className="bg-slate-600 hover:bg-slate-700">Edit</Button>
                                        </Link>
                                        <Button
                                            disabled={processing}
                                            onClick={() => handleDelete(grade.id, grade.grade)}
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
