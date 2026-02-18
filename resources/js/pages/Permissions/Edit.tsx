import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm, usePage } from '@inertiajs/react';
import { CircleAlert } from 'lucide-react';

// Define the Permission interface
interface Permission {
    id: number;
    name: string;
    description: string;
}

interface PageProps {
    permission: Permission;
    errors: Record<string, string>;
}

export default function Edit() {
    const { permission } = usePage().props as PageProps;

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Permissions', href: '/permissions' },
        { title: 'Edit', href: route('permissions.edit', permission.id) },
    ];

    const { data, setData, put, processing, errors } = useForm({
        name: permission.name,
        description: permission.description || '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('permissions.update', permission.id));
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit Permission: ${permission.name}`} />
            <div className='w-8/12 p-4'>
                <form onSubmit={handleSubmit} className='space-y-4'>
                    {/* Error Alert */}
                    {Object.keys(errors).length > 0 &&(
                        <Alert variant="destructive">
                        <CircleAlert className="h-4 w-4" />
                        <AlertTitle>Errors!</AlertTitle>
                        <AlertDescription>
                            <ul>
                                {Object.entries(errors).map(([key, message]) => (
                                    <li key={key}>{message as string}</li>
                                ))}
                            </ul>
                        </AlertDescription>
                      </Alert>
                    )}

                    <div className='gap-1.5'>
                        <Label htmlFor="name">Permission Name</Label>
                        <Input placeholder="e.g., delete_sales" value={data.name} onChange={(e) => setData('name', e.target.value)} />
                    </div>
                    
                    <div className='gap-1.5'>
                        <Label htmlFor="description">Description</Label>
                        <Textarea placeholder="e.g., Allows user to delete sales" value={data.description}  onChange={(e) => setData('description', e.target.value)}/>
                    </div>

                    <Button disabled={processing} type="submit">Update Permission</Button>
                </form>
            </div>
        </AppLayout>
    );
}