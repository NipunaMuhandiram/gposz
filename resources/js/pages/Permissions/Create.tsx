import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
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
    { title: 'Permissions', href: '/permissions' },
    { title: 'Create', href: '/permissions/create' },
];

// --- INTERFACES ---
interface AvailablePermission {
    name: string;
    description: string;
}
interface PageProps {
    availablePermissions: AvailablePermission[];
    errors: Record<string, string>;
}

export default function Create() {
    const { availablePermissions } = usePage().props as PageProps;

    const { data, setData, post, processing, errors } = useForm({
        name: '', // This will hold the selected permission name
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('permissions.store'));
    };
    
    // Get the description of the selected permission to show the user
    const selectedDescription = availablePermissions.find(p => p.name === data.name)?.description;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Add New Permission" />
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

                    {/* --- THIS IS THE NEW DROPDOWN --- */}
                    <div className='gap-1.5'>
                        <Label htmlFor="name">Available Permissions</Label>
                        
                        {availablePermissions.length > 0 ? (
                            <>
                                <Select onValueChange={(value) => setData('name', value)} value={data.name}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select a permission to add..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {availablePermissions.map(perm => (
                                            <SelectItem key={perm.name} value={perm.name}>
                                                {perm.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {selectedDescription && (
                                    <p className="text-sm text-muted-foreground mt-2">
                                        <b>Description:</b> {selectedDescription}
                                    </p>
                                )}
                            </>
                        ) : (
                            <p className="text-sm text-muted-foreground mt-2">
                                All available permissions have already been added to the database.
                            </p>
                        )}
                    </div>

                    <Button disabled={processing || data.name === '' || availablePermissions.length === 0} type="submit">
                        Add Permission to System
                    </Button>
                </form>
            </div>
        </AppLayout>
    );
}