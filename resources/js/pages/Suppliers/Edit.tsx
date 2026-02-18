import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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

// Define the Supplier interface
interface Supplier {
    id: number;
    name: string;
    contact_name: string;
    phone: string;
    email: string;
    address: string;
    notes: string;
    status: string;
}

interface PageProps {
    supplier: Supplier;
    errors: Record<string, string>;
}

export default function Edit() {
    const { supplier } = usePage().props as PageProps;

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Suppliers', href: '/suppliers' },
        { title: 'Edit', href: route('suppliers.edit', supplier.id) },
    ];

    const { data, setData, put, processing, errors } = useForm({
        name: supplier.name,
        contact_name: supplier.contact_name || '',
        phone: supplier.phone || '',
        email: supplier.email || '',
        address: supplier.address || '',
        notes: supplier.notes || '',
        status: supplier.status,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('suppliers.update', supplier.id));
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit Supplier: ${supplier.name}`} />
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
                        <Label htmlFor="name">Name</Label>
                        <Input placeholder="Supplier Name" value={data.name} onChange={(e) => setData('name', e.target.value)} />
                    </div>
                    <div className='gap-1.5'>
                        <Label htmlFor="contact_name">Contact Name</Label>
                        <Input placeholder="Contact Name" value={data.contact_name} onChange={(e) => setData('contact_name', e.target.value)} />
                    </div>
                    <div className='gap-1.5'>
                        <Label htmlFor="phone">Phone</Label>
                        <Input placeholder="Phone" value={data.phone} onChange={(e) => setData('phone', e.target.value)} />
                    </div>
                    <div className='gap-1.5'>
                        <Label htmlFor="email">Email</Label>
                        <Input placeholder="Email" value={data.email} onChange={(e) => setData('email', e.target.value)} />
                    </div>
                    <div className='gap-1.5'>
                        <Label htmlFor="address">Address</Label>
                        <Textarea placeholder="Address" value={data.address}  onChange={(e) => setData('address', e.target.value)}/>
                    </div>
                    <div className='gap-1.5'>
                        <Label htmlFor="notes">Notes</Label>
                        <Textarea placeholder="Notes" value={data.notes}  onChange={(e) => setData('notes', e.target.value)}/>
                    </div>

                    {/* Status Dropdown */}
                    <div className='gap-1.5'>
                        <Label htmlFor="status">Status</Label>
                        <Select onValueChange={(value) => setData('status', value)} value={data.status}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select a status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="active">Active</SelectItem>
                                <SelectItem value="inactive">Inactive</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <Button disabled={processing} type="submit">Update Supplier</Button>
                </form>
            </div>
        </AppLayout>
    );
}