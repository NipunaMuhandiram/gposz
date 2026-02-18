import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Users', href: '/users' },
    { title: 'Edit', href: '#' },
];

// Define interfaces
interface User {
    id: number;
    name: string;
    email: string;
    role_id: number | null;
}
interface Role {
    id: number;
    name: string;
}
interface PageProps {
    userToEdit: User;
    roles: Role[];
    errors: Record<string, string>;
}

export default function Edit() {
    const { userToEdit, roles } = usePage().props as PageProps;

    const { data, setData, put, processing, errors } = useForm({
        name: userToEdit.name,
        email: userToEdit.email,
        role_id: String(userToEdit.role_id || ''), // Convert null to empty string for Select
        password: '',
        password_confirmation: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('users.update', userToEdit.id));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit User: ${userToEdit.name}`} />
            <div className='w-8/12 p-4'>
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
                        <Label htmlFor="name">Name</Label>
                        <Input value={data.name} onChange={(e) => setData('name', e.target.value)} />
                    </div>
                    
                    <div className='gap-1.5'>
                        <Label htmlFor="email">Email</Label>
                        <Input type="email" value={data.email} onChange={(e) => setData('email', e.tagret.value)} />
                    </div>

                    {/* --- ROLE SELECTOR --- */}
                    <div className='gap-1.5'>
                        <Label htmlFor="role_id">Role</Label>
                        <Select onValueChange={(value) => setData('role_id', value)} value={data.role_id || undefined}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select a role" />
                            </SelectTrigger>
                            <SelectContent>
                                {roles.map(role => (
                                    <SelectItem key={role.id} value={String(role.id)}>
                                        {role.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                    </div>
                    
                    <div className='gap-1.5'>
                        <Label>Password (Leave blank to keep unchanged)</Label>
                        <Input type="password" value={data.password} onChange={(e) => setData('password', e.target.value)} />
                    </div>
                    
                    <div className='gap-1.5'>
                        <Label>Confirm Password</Label>
                        <Input type="password" value={data.password_confirmation} onChange={(e) => setData('password_confirmation', e.target.value)} />
                    </div>

                    <Button disabled={processing} type="submit">Update User</Button>
                </form>
            </div>
        </AppLayout>
    );
}