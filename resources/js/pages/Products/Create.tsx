import AppLayout from '@/layouts/app-layout';
import { Head, useForm, usePage } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { type BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Products', href: '/products' },
    { title: 'Create', href: '/products/create' },
];

export default function Create() {
    const { categories } = usePage().props as { categories: string[] };
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        sku: '',
        category: '',
        price: '',
        cost: '',
        stock: 0,
        unit: 'piece',
        low_stock_threshold: 0,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('products.store'));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create Product" />
            <div className="m-6 max-w-xl">
                <h2 className="text-2xl font-semibold mb-4">Add New Product</h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <Label htmlFor="name">Name</Label>
                        <Input id="name" required value={data.name} onChange={(e) => setData('name', e.target.value)} />
                        {errors.name && <p className="text-red-500 text-sm">{errors.name}</p>}
                    </div>

                    <div>
                        <Label htmlFor="sku">SKU</Label>
                        <Input id="sku" value={data.sku} onChange={(e) => setData('sku', e.target.value)} />
                        {errors.sku && <p className="text-red-500 text-sm">{errors.sku}</p>}
                    </div>

                    <div>
                        <Label htmlFor="category">Category</Label>
                        <Input
                            id="category"
                            list="category-suggestions"
                            value={data.category}
                            onChange={(e) => setData('category', e.target.value)}
                        />
                        <datalist id="category-suggestions">
                            {categories.map((cat, index) => (
                                <option key={index} value={cat} />
                            ))}
                        </datalist>
                        {errors.category && <p className="text-red-500 text-sm">{errors.category}</p>}
                    </div>

                    <div>
                        <Label htmlFor="price">Price</Label>
                        <Input
                            id="price"
                            type="number"
                            step="0.01"
                            min="0"
                            required
                            value={data.price}
                            onChange={(e) => setData('price', e.target.value)}
                        />
                        {errors.price && <p className="text-red-500 text-sm">{errors.price}</p>}
                    </div>

                    <div>
                        <Label htmlFor="cost">Cost</Label>
                        <Input
                            id="cost"
                            type="number"
                            step="0.01"
                            min="0"
                            value={data.cost}
                            onChange={(e) => setData('cost', e.target.value)}
                        />
                        {errors.cost && <p className="text-red-500 text-sm">{errors.cost}</p>}
                    </div>

                    <div>
                        <Label htmlFor="stock">Stock</Label>
                        <Input
                            id="stock"
                            type="number"
                            min="0"
                            required
                            value={data.stock}
                            onChange={(e) => setData('stock', parseInt(e.target.value))}
                        />
                        {errors.stock && <p className="text-red-500 text-sm">{errors.stock}</p>}
                    </div>

                    <div>
                        <Label htmlFor="unit">Unit</Label>
                        <Input id="unit" value={data.unit} onChange={(e) => setData('unit', e.target.value)} />
                        {errors.unit && <p className="text-red-500 text-sm">{errors.unit}</p>}
                    </div>

                    <div>
                        <Label htmlFor="low_stock_threshold">Low Stock Threshold</Label>
                        <Input
                            id="low_stock_threshold"
                            type="number"
                            min="0"
                            value={data.low_stock_threshold}
                            onChange={(e) => setData('low_stock_threshold', parseInt(e.target.value))}
                        />
                        {errors.low_stock_threshold && (
                            <p className="text-red-500 text-sm">{errors.low_stock_threshold}</p>
                        )}
                    </div>

                    <Button type="submit" disabled={processing}>
                        {processing ? 'Saving...' : 'Save Product'}
                    </Button>
                </form>
            </div>
        </AppLayout>
    );
}
