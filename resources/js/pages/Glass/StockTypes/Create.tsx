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

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Glass Stock', href: '/glass-stock-types' },
    { title: 'Create', href: '/glass-stock-types/create' },
];

// Interfaces for the dropdown data
interface GlassType { id: number; name: string; }
interface GlassGrade { id: number; name: string; }

interface PageProps {
    glassTypes: GlassType[];
    glassGrades: GlassGrade[];
}

export default function Create() {
    const { glassTypes, glassGrades } = usePage().props as PageProps;

    const { data, setData, post, processing, errors } = useForm({
        glass_type_id: '',
        glass_grade_id: '',
        thickness: '',
        cost_per_sq_ft: '',
        selling_price: '',
        description: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('glass-stock-types.store'));
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create Stock Type" />
            <div className='w-8/12 p-4'>
                <form onSubmit={handleSubmit} className='space-y-4'>
                    {/* Error Alert */}
                    {Object.keys(errors).length > 0 && (
                        <Alert>
                            <CircleAlert className="h-4 w-4" />
                            <AlertTitle>Errors!</AlertTitle>
                            <AlertDescription>
                                <ul>
                                    {Object.values(errors).map((message, i) => (
                                        <li key={i}>{message}</li>
                                    ))}
                                </ul>
                            </AlertDescription>
                        </Alert>
                    )}

                    {/* Glass Type Dropdown */}
                    <div className='gap-1.5'>
                        <Label htmlFor="glass_type_id">Glass Type</Label>
                        <Select onValueChange={(value) => setData('glass_type_id', value)} value={data.glass_type_id}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select a glass type" />
                            </SelectTrigger>
                            <SelectContent>
                                {glassTypes.map(type => (
                                    <SelectItem key={type.id} value={String(type.id)}>
                                        {type.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Glass Grade Dropdown */}
                    <div className='gap-1.5'>
                        <Label htmlFor="glass_grade_id">Glass Grade</Label>
                        <Select onValueChange={(value) => setData('glass_grade_id', value)} value={data.glass_grade_id}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select a glass grade" />
                            </SelectTrigger>
                            <SelectContent>
                                {glassGrades.map(grade => (
                                    <SelectItem key={grade.id} value={String(grade.id)}>
                                        {grade.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Thickness Input */}
                    <div className='gap-1.5'>
                        <Label htmlFor="thickness">Thickness (mm)</Label>
                        <Input type="number" step="0.01" placeholder="e.g., 6" value={data.thickness} onChange={(e) => setData('thickness', e.target.value)} />
                    </div>

                    {/* Cost Input */}
                    <div className='gap-1.5'>
                        <Label htmlFor="cost_per_sq_ft">Cost per sq.ft</Label>
                        <Input type="number" step="0.01" placeholder="e.g., 10.50" value={data.cost_per_sq_ft} onChange={(e) => setData('cost_per_sq_ft', e.target.value)} />
                    </div>

                    {/* Selling Price Input */}
                    <div className='gap-1.5'>
                        <Label htmlFor="selling_price">Selling Price per sq.ft</Label>
                        <Input type="number" step="0.01" placeholder="e.g., 15.00" value={data.selling_price} onChange={(e) => setData('selling_price', e.target.value)} />
                    </div>

                    <div className='gap-1.5'>
                        <Label htmlFor="description">Description</Label>
                        <Textarea placeholder="Optional description" value={data.description} onChange={(e) => setData('description', e.target.value)} />
                    </div>

                    <Button disabled={processing} type="submit">Create Stock Type</Button>
                </form>
            </div>
        </AppLayout>
    );
}