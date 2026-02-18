import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm, usePage } from '@inertiajs/react';
import { CircleAlert } from 'lucide-react';
import { Checkbox } from "@/components/ui/checkbox"; // <-- Import Checkbox
import React from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Roles', href: '/roles' },
    { title: 'Create', href: '/roles/create' },
];

// --- INTERFACES (NEW) ---
interface Permission {
    id: number;
    name: string;
}
interface PageProps {
    allPermissions: Permission[];
    errors: Record<string, string>;
}

export default function Create() {
    const { allPermissions } = usePage().props as PageProps; // <-- GET PERMISSIONS

    const { data, setData, post, processing, errors } = useForm({
        name: '',
        description: '',
        permissions: [] as number[], // <-- ADDED: default to empty array
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('roles.store'));
    };

    // --- ADD THIS HANDLER ---
    // Handle checkbox changes
    const handlePermissionChange = (checked: boolean | string, permissionId: number) => {
        if (checked) {
            // Add permissionId to the array
            setData('permissions', [...data.permissions, permissionId]);
        } else {
            // Remove permissionId from the array
            setData('permissions', data.permissions.filter(id => id !== permissionId));
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create New Role" />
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
                        <Label htmlFor="name">Role Name</Label>
                        <Input value={data.name} onChange={(e) => setData('name', e.target.value)} />
                    </div>
                    
                    <div className='gap-1.5'>
                        <Label htmlFor="description">Description</Label>
                        <Textarea value={data.description} onChange={(e) => setData('description', e.target.value)} />
                    </div>
                    
                    {/* --- ADDED THIS SECTION --- */}
                    <div className='gap-1.5'>
                        <Label>Permissions</Label>
                        <div className='p-4 border rounded-md grid grid-cols-1 md:grid-cols-3 gap-4'>
                            {allPermissions.map((permission) => (
                                <div key={permission.id} className="flex items-center space-x-2">
                                    <Checkbox 
                                        id={`perm_${permission.id}`}
                                        // Check if permission.id is in our data.permissions array
                                        checked={data.permissions.includes(permission.id)}
                                        onCheckedChange={(checked) => handlePermissionChange(checked, permission.id)}
                                    />
                                    <label
                                        htmlFor={`perm_${permission.id}`}
                                        className="text-sm font-medium leading-none"
                                    >
                                        {permission.name}
                                    </label>
                                </div>
                            ))}
                        </div>
                    </div>

                    <Button disabled={processing} type="submit">Create Role</Button>
                </form>
            </div>
        </AppLayout>
    );
}