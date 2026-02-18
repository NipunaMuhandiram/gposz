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

// Define the Product interface
interface Product {
    id: number;
    name: string;
    description: string;
    price: number;
    stock: number;
    status: string;
    // Added new fields
    sku?: string;
    category?: string;
    cost?: number;
    unit?: string;
    low_stock_threshold?: number;
}

interface PageProps {
    product: Product;
    categories: string[]; // Added categories
    errors: Record<string, string>;
}

export default function Edit() {
    const { product, categories } = usePage().props as PageProps;

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Products', href: '/products' },
        { title: 'Edit', href: route('products.edit', product.id) },
    ];

    const { data, setData, put, processing, errors } = useForm({
        name: product.name,
        price: product.price,
        stock: product.stock,
        description: product.description || '',
        status: product.status,
        // Added new fields
        sku: product.sku || '',
        category: product.category || '',
        cost: product.cost || '',
        unit: product.unit || 'piece',
        low_stock_threshold: product.low_stock_threshold || 0,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('products.update', product.id));
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit Product: ${product.name}`} />
            <div className='w-8/12 p-4'>
                <form onSubmit={handleSubmit} className='space-y-4'>
                    {/* Error Alert */}
                    {Object.keys(errors).length > 0 && (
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
                        <Input id="name" required placeholder="Product Name" value={data.name} onChange={(e) => setData('name', e.target.value)} />
                    </div>

                    <div className='gap-1.5'>
                        <Label htmlFor="sku">SKU</Label>
                        <Input id="sku" placeholder="SKU" value={data.sku} onChange={(e) => setData('sku', e.target.value)} />
                    </div>

                    <div className='gap-1.5'>
                        <Label htmlFor="category">Category</Label>
                        <Input
                            id="category"
                            list="category-suggestions"
                            placeholder="Category"
                            value={data.category}
                            onChange={(e) => setData('category', e.target.value)}
                        />
                        <datalist id="category-suggestions">
                            {categories.map((cat, index) => (
                                <option key={index} value={cat} />
                            ))}
                        </datalist>
                    </div>

                    <div className='gap-1.5'>
                        <Label htmlFor="price">Price</Label>
                        <Input
                            id="price"
                            type="number"
                            step="0.01"
                            min="0"
                            required
                            placeholder="Price"
                            value={data.price}
                            onChange={(e) => setData('price', parseFloat(e.target.value) || 0)}
                        />
                    </div>

                    <div className='gap-1.5'>
                        <Label htmlFor="cost">Cost</Label>
                        <Input
                            id="cost"
                            type="number"
                            step="0.01"
                            min="0"
                            placeholder="Cost"
                            value={data.cost}
                            onChange={(e) => setData('cost', parseFloat(e.target.value) || '')}
                        />
                    </div>

                    <div className='gap-1.5'>
                        <Label htmlFor="stock">Stock</Label>
                        <Input
                            id="stock"
                            type="number"
                            min="0"
                            required
                            placeholder="Stock"
                            value={data.stock}
                            onChange={(e) => setData('stock', parseInt(e.target.value) || 0)}
                        />
                    </div>

                    <div className='gap-1.5'>
                        <Label htmlFor="unit">Unit</Label>
                        <Input id="unit" placeholder="Unit" value={data.unit} onChange={(e) => setData('unit', e.target.value)} />
                    </div>

                    <div className='gap-1.5'>
                        <Label htmlFor="low_stock_threshold">Low Stock Threshold</Label>
                        <Input
                            id="low_stock_threshold"
                            type="number"
                            min="0"
                            placeholder="Low Stock Threshold"
                            value={data.low_stock_threshold}
                            onChange={(e) => setData('low_stock_threshold', parseInt(e.target.value) || 0)}
                        />
                    </div>

                    <div className='gap-1.5'>
                        <Label htmlFor="description">Description</Label>
                        <Textarea id="description" placeholder="Description" value={data.description} onChange={(e) => setData('description', e.target.value)} />
                    </div>

                    {/* Status Dropdown <-- ADDED */}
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

                    <Button disabled={processing} type="submit">Update Product</Button>
                </form>
            </div>
        </AppLayout>
    );
}