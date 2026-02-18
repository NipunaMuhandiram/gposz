import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"

// --- INTERFACES ---
interface SaleItem {
    id: number;
    product_id: number | null;
    inventory_id: number | null;
    quantity: number;
    sq_ft_sold: number | null;
    unit_price: number;
    total_price: number;
    // Eager-loaded data:
    product: { name: string } | null;
    glass_inventory: { glass_stock_type: { name: string } } | null;
}
interface Sale {
    id: number;
    total_amount: number;
    paid_amount: number;
    due_amount: number;
    status: string;
    created_at: string;
    customer: { name: string } | null;
    walk_in_name?: string;
    walk_in_mobile?: string;
    user: { name: string };
    items: SaleItem[];
}
interface PageProps {
    sale: Sale;
}

export default function Show() {
    const { sale } = usePage().props as PageProps;

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Sales', href: '/sales' },
        { title: `Sale #${sale.id}`, href: route('sales.show', sale.id) },
    ];

    // Helper to get item name
    const getItemName = (item: SaleItem) => {
        if (item.product) {
            return item.product.name;
        }
        if (item.glass_inventory) {
            return item.glass_inventory.glass_stock_type.name;
        }
        return 'Item Not Found';
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Sale #${sale.id}`} />

            <div className='p-4 max-w-4xl mx-auto'>
                <div className='flex justify-between items-center mb-4'>
                    <h1 className='text-2xl font-bold'>Sale #{sale.id}</h1>
                    <Link href={route('pos.edit', sale.id)}>
                        <Button>Edit Sale</Button>
                    </Link>
                </div>

                {/* --- SALE DETAILS --- */}
                <div className='grid grid-cols-1 md:grid-cols-3 gap-4 mb-4'>
                    <Card>
                        <CardHeader><CardTitle>Customer</CardTitle></CardHeader>
                        <CardContent>
                            <div className="font-semibold">{sale.customer?.name || sale.walk_in_name || "Walk-in Customer"}</div>
                            {sale.walk_in_mobile && <div className="text-sm text-muted-foreground">{sale.walk_in_mobile}</div>}
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader><CardTitle>Cashier</CardTitle></CardHeader>
                        <CardContent>{sale.user.name}</CardContent>
                    </Card>
                    <Card>
                        <CardHeader><CardTitle>Date</CardTitle></CardHeader>
                        <CardContent>{new Date(sale.created_at).toLocaleString()}</CardContent>
                    </Card>
                </div>

                {/* --- SALE ITEMS --- */}
                <Card className='mb-4'>
                    <CardHeader><CardTitle>Sale Items</CardTitle></CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Item Name</TableHead>
                                    <TableHead>Qty / Size</TableHead>
                                    <TableHead>Unit Price</TableHead>
                                    <TableHead>Total Price</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {sale.items.map(item => (
                                    <TableRow key={item.id}>
                                        <TableCell>{getItemName(item)}</TableCell>
                                        <TableCell>
                                            {item.product_id
                                                ? `Qty: ${item.quantity}`
                                                : `${item.sq_ft_sold?.toFixed(2)} sq.ft`
                                            }
                                        </TableCell>
                                        <TableCell>${item.unit_price.toFixed(2)}</TableCell>
                                        <TableCell>${item.total_price.toFixed(2)}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                {/* --- TOTALS --- */}
                <Card className='w-full md:w-1/2 ml-auto'>
                    <CardHeader><CardTitle>Payment Details</CardTitle></CardHeader>
                    <CardContent className='space-y-4'>
                        <div className='flex justify-between font-medium'>
                            <span>Subtotal</span>
                            <span>${sale.total_amount.toFixed(2)}</span>
                        </div>
                        <div className='flex justify-between font-medium'>
                            <span>Paid</span>
                            <span>${sale.paid_amount.toFixed(2)}</span>
                        </div>
                        <div className='flex justify-between font-bold text-lg'>
                            <span>Due</span>
                            <span>${sale.due_amount.toFixed(2)}</span>
                        </div>
                        <div className='flex justify-between items-center'>
                            <span>Status</span>
                            <Badge>{sale.status}</Badge>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}