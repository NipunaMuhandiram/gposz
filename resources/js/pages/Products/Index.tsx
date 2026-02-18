import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Megaphone, Plus } from 'lucide-react';
import { useState } from 'react';
import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Products', href: '/products' },
];

interface Product {
    id: number;
    name: string;
    sku?: string;
    category?: string;
    price: number;
    cost?: number;
    stock: number;
    unit?: string;
    low_stock_threshold?: number;
}

interface PageProps {
    flash?: { message?: string };
    products: Product[];
}

export default function Index() {
    const { products, flash } = usePage().props as PageProps;
    const { processing, delete: destroy } = useForm();

    // Restock Modal State
    const [restockOpen, setRestockOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const { data: restockData, setData: setRestockData, put: putRestock, processing: restockProcessing, reset: resetRestock, errors: restockErrors } = useForm({
        quantity: 1,
        cost: '',
        price: '',
    });

    const handleDelete = (id: number, name: string) => {
        if (confirm(`Delete product: ${name}?`)) {
            destroy(route('products.destroy', id));
        }
    };

    const openRestockModal = (product: Product) => {
        setSelectedProduct(product);
        setRestockData({
            quantity: 1,
            cost: product.cost?.toString() || '',
            price: product.price.toString(),
        });
        setRestockOpen(true);
    };

    const handleRestockSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedProduct) return;

        putRestock(route('products.restock', selectedProduct.id), {
            onSuccess: () => {
                setRestockOpen(false);
                resetRestock();
                setSelectedProduct(null);
            }
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Products" />

            <div className="m-4">
                <Link href={route('products.create')}>
                    <Button>Create Product</Button>
                </Link>
            </div>

            {flash?.message && (
                <div className="m-4">
                    <Alert>
                        <Megaphone className="h-4 w-4" />
                        <AlertTitle>Notification!</AlertTitle>
                        <AlertDescription>{flash.message}</AlertDescription>
                    </Alert>
                </div>
            )}

            {products.length > 0 && (
                <div className="m-4">
                    <Table>
                        <TableCaption>List of products in inventory.</TableCaption>
                        <TableHeader>
                            <TableRow>
                                <TableHead>ID</TableHead>
                                <TableHead>Name</TableHead>
                                <TableHead>SKU</TableHead>
                                <TableHead>Category</TableHead>
                                <TableHead>Price</TableHead>
                                <TableHead>Stock</TableHead>
                                <TableHead>Unit</TableHead>
                                <TableHead className="text-center">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {products.map((product) => (
                                <TableRow key={product.id}>
                                    <TableCell>{product.id}</TableCell>
                                    <TableCell>{product.name}</TableCell>
                                    <TableCell>{product.sku}</TableCell>
                                    <TableCell>{product.category}</TableCell>
                                    <TableCell>{product.price.toFixed(2)}</TableCell>
                                    <TableCell>{product.stock}</TableCell>
                                    <TableCell>{product.unit}</TableCell>
                                    <TableCell className="text-center space-x-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="bg-green-100 hover:bg-green-200 text-green-800 border-green-300"
                                            onClick={() => openRestockModal(product)}
                                        >
                                            <Plus className="h-4 w-4 mr-1" />
                                            Restock
                                        </Button>
                                        <Link href={route('products.edit', product.id)}>
                                            <Button size="sm" className="bg-slate-600 hover:bg-slate-700">Edit</Button>
                                        </Link>
                                        <Button
                                            size="sm"
                                            disabled={processing}
                                            onClick={() => handleDelete(product.id, product.name)}
                                            className="bg-red-500 hover:bg-red-700"
                                        >
                                            Delete
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            )}

            <Dialog open={restockOpen} onOpenChange={setRestockOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Restock Product</DialogTitle>
                        <DialogDescription>
                            Add inventory to <strong>{selectedProduct?.name}</strong>.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleRestockSubmit} className="space-y-4">
                        <div>
                            <Label htmlFor="restock-quantity">Quantity to Add</Label>
                            <Input
                                id="restock-quantity"
                                type="number"
                                min="1"
                                required
                                value={restockData.quantity}
                                onChange={(e) => setRestockData('quantity', parseInt(e.target.value))}
                            />
                            {restockErrors.quantity && <p className="text-red-500 text-sm">{restockErrors.quantity}</p>}
                        </div>

                        <div>
                            <Label htmlFor="restock-cost">New Unit Cost (Optional)</Label>
                            <Input
                                id="restock-cost"
                                type="number"
                                step="0.01"
                                min="0"
                                value={restockData.cost}
                                onChange={(e) => setRestockData('cost', e.target.value)}
                                placeholder="Leave empty to keep current"
                            />
                            {restockErrors.cost && <p className="text-red-500 text-sm">{restockErrors.cost}</p>}
                        </div>

                        <div>
                            <Label htmlFor="restock-price">New Selling Price (Optional)</Label>
                            <Input
                                id="restock-price"
                                type="number"
                                step="0.01"
                                min="0"
                                value={restockData.price}
                                onChange={(e) => setRestockData('price', e.target.value)}
                                placeholder="Leave empty to keep current"
                            />
                            {restockErrors.price && <p className="text-red-500 text-sm">{restockErrors.price}</p>}
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="secondary" onClick={() => setRestockOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={restockProcessing}>
                                {restockProcessing ? 'Updating...' : 'Confirm Restock'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
