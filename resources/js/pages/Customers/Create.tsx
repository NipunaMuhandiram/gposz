import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import { CircleAlert } from 'lucide-react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Create a New Customer', // Changed
        href: '/customers/create', // Changed
    },
];

export default function Create() {

    const { data, setData, post, processing, errors } = useForm({
        name: '',
        phone: '',
        email: '',
        address: '',
        discount_type: 'percentage',
        discount_value: 0,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('customers.store')); // Changed
    }


    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create a New Customer" /> {/* Changed */}
            <div className='w-8/12 p-4'>
                <form onSubmit={handleSubmit} className='space-y-4'>
                    {Object.keys(errors).length > 0 && (
                        <Alert>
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
                        <Input placeholder="Customer Name" value={data.name} onChange={(e) => setData('name', e.target.value)} />
                    </div>
                    {/* Removed contact_name field */}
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
                        <Textarea placeholder="Address" value={data.address} onChange={(e) => setData('address', e.target.value)} />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className='gap-1.5'>
                            <Label htmlFor="discount_type">Discount Type</Label>
                            <Select onValueChange={(value) => setData('discount_type', value)} value={data.discount_type}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select Type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="percentage">Percentage (%)</SelectItem>
                                    <SelectItem value="fixed">Fixed Amount</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className='gap-1.5'>
                            <Label htmlFor="discount_value">Discount Value</Label>
                            <Input
                                type="number"
                                min="0"
                                step="0.01"
                                placeholder="0.00"
                                value={data.discount_value}
                                onChange={(e) => setData('discount_value', e.target.value)}
                            />
                        </div>
                    </div>
                    {/* Removed notes field */}
                    <Button disabled={processing} type="submit">Add Customer</Button> {/* Changed */}
                </form>
            </div>
        </AppLayout>
    );
}