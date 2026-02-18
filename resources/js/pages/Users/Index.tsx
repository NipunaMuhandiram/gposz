import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, usePage } from '@inertiajs/react';
import { Trash, Pencil, CircleAlert } from 'lucide-react';
import React from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'User Management', href: '/users' },
];

interface Role {
    id: number;
    name: string;
}

interface User {
    id: number;
    name: string;
    email: string;
    role: Role | null;
}

interface PageProps {
    users: User[];
    flash?: { message?: string };
    errors?: Record<string, string>;
}

export default function Index() {
    const { users, flash, errors: pageErrors } = usePage().props as PageProps;

    const handleDelete = (userId: number) => {
        if (confirm('Are you sure you want to delete this user?')) {
            // @ts-ignore
            window.location.href = route('users.destroy', userId); // Inertia delete will work if JS intercepts
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="User Management" />

            {pageErrors && Object.keys(pageErrors).length > 0 && (
                <Alert variant="destructive" className="mb-4">
                    <CircleAlert className="h-4 w-4" />
                    <AlertTitle>Error!</AlertTitle>
                    <AlertDescription>
                        {Object.values(pageErrors).map((msg, i) => <div key={i}>{msg}</div>)}
                    </AlertDescription>
                </Alert>
            )}

            {flash?.message && (
                <Alert variant="default" className="mb-4">
                    <CircleAlert className="h-4 w-4" />
                    <AlertTitle>Success!</AlertTitle>
                    <AlertDescription>{flash.message}</AlertDescription>
                </Alert>
            )}

            <div className="p-4 border rounded-lg shadow-md bg-white dark:bg-slate-900">
                <h3 className="text-lg font-semibold mb-4">All Users</h3>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>ID</TableHead>
                            <TableHead>Name</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead>Role</TableHead>
                            <TableHead>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {users.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center">
                                    No users found
                                </TableCell>
                            </TableRow>
                        )}
                        {users.map(user => (
                            <TableRow key={user.id}>
                                <TableCell>{user.id}</TableCell>
                                <TableCell>{user.name}</TableCell>
                                <TableCell>{user.email}</TableCell>
                                <TableCell>{user.role?.name || 'No Role'}</TableCell>
                                <TableCell className="flex gap-2">
                                    <Button size="icon" variant="outline" onClick={() => window.location.href = route('users.edit', user.id)}>
                                        <Pencil className="h-4 w-4" />
                                    </Button>
                                    <Button size="icon" variant="destructive" onClick={() => handleDelete(user.id)}>
                                        <Trash className="h-4 w-4" />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </AppLayout>
    );
}
