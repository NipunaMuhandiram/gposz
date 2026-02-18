import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm, usePage } from '@inertiajs/react';
import { CircleAlert } from 'lucide-react';

// Define the GlassGrade interface
interface GlassGrade {
    id: number;
    name: string;
    description: string;
    price_multiplier: number;
}

interface PageProps {
    glassGrade: GlassGrade;
    errors: Record<string, string>;
}

export default function Edit() {
    const { glassGrade } = usePage().props as PageProps;

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Glass Grades', href: '/glass-grades' },
        { title: 'Edit', href: route('glass-grades.edit', glassGrade.id) },
    ];

    const { data, setData, put, processing, errors } = useForm({
        name: glassGrade.name,
        price_multiplier: glassGrade.price_multiplier,
        description: glassGrade.description || '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('glass-grades.update', glassGrade.id));
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit Glass Grade: ${glassGrade.name}`} />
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
                        <Input placeholder="Grade Name" value={data.name} onChange={(e) => setData('name', e.target.value)} />
                    </div>

                    <div className='gap-1.5'>
                        <Label htmlFor="price_multiplier">Price Multiplier</Label>
                        <Input 
                            type="number" 
                            step="0.01" 
                            placeholder="e.g., 1.2" 
                            value={data.price_multiplier} 
                            onChange={(e) => setData('price_multiplier', parseFloat(e.target.value) || 0)} 
                        />
                    </div>
                    
                    <div className='gap-1.5'>
                        <Label htmlFor="description">Description</Label>
                        <Textarea placeholder="Description" value={data.description}  onChange={(e) => setData('description', e.target.value)}/>
                    </div>

                    <Button disabled={processing} type="submit">Update Glass Grade</Button>
                </form>
            </div>
        </AppLayout>
    );
}