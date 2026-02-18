// import { PlaceholderPattern } from '@/components/ui/placeholder-pattern';
// import AppLayout from '@/layouts/app-layout';
// import { dashboard } from '@/routes';
// import { type BreadcrumbItem } from '@/types';
// import { Head } from '@inertiajs/react';

// const breadcrumbs: BreadcrumbItem[] = [
//     {
//         title: 'Dashboard',
//         href: dashboard().url,
//     },
// ];

// export default function Dashboard() {
//     return (
//         <AppLayout breadcrumbs={breadcrumbs}>
//             <Head title="Dashboard" />
//             <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
//                 <div className="grid auto-rows-min gap-4 md:grid-cols-3">
//                     <div className="relative aspect-video overflow-hidden rounded-xl border border-sidebar-border/70 dark:border-sidebar-border">
//                         <PlaceholderPattern className="absolute inset-0 size-full stroke-neutral-900/20 dark:stroke-neutral-100/20" />
//                     </div>
//                     <div className="relative aspect-video overflow-hidden rounded-xl border border-sidebar-border/70 dark:border-sidebar-border">
//                         <PlaceholderPattern className="absolute inset-0 size-full stroke-neutral-900/20 dark:stroke-neutral-100/20" />
//                     </div>
//                     <div className="relative aspect-video overflow-hidden rounded-xl border border-sidebar-border/70 dark:border-sidebar-border">
//                         <PlaceholderPattern className="absolute inset-0 size-full stroke-neutral-900/20 dark:stroke-neutral-100/20" />
//                     </div>
//                 </div>
//                 <div className="relative min-h-[100vh] flex-1 overflow-hidden rounded-xl border border-sidebar-border/70 md:min-h-min dark:border-sidebar-border">
//                     <PlaceholderPattern className="absolute inset-0 size-full stroke-neutral-900/20 dark:stroke-neutral-100/20" />
//                 </div>
//             </div>
//         </AppLayout>
//     );
// }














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
import { ArrowUpRight, ArrowDownRight, DollarSign, ShoppingCart, Users, AlertTriangle, Calculator, Plus, TrendingUp, TrendingDown, Package, Layers } from 'lucide-react';
import { Bar, BarChart, Line, LineChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend } from "recharts";

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
];

// --- INTERFACES ---
interface Sale {
    id: number;
    customer: { name: string } | null;
    total_amount: number;
    created_at: string;
}
interface LowStockItem {
    name: string;
    stock: string;
    type: string;
}
interface TopItem {
    name: string;
    value: string;
}

interface MoneyFlowItem {
    name: string;
    sales: number;
    purchases: number;
}

interface PageProps {
    totalSalesToday: number;
    ordersCountToday: number;
    salesGrowthPercent: number;

    totalPurchasesMonth: number;
    purchasesCountMonth: number;

    walkInCountMonth: number;
    recentSales: Sale[];
    lowStockItems: LowStockItem[];

    topProducts: TopItem[];
    topGlass: TopItem[];
    moneyFlow: MoneyFlowItem[];
}

export default function Dashboard() {
    const {
        totalSalesToday,
        ordersCountToday,
        salesGrowthPercent,
        totalPurchasesMonth,
        purchasesCountMonth,
        walkInCountMonth,
        recentSales,
        lowStockItems,
        topProducts,
        topGlass,
        moneyFlow
    } = usePage().props as PageProps;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />

            {/* --- QUICK LINKS --- */}
            <div className='m-4 flex gap-2'>
                <Link href={route('pos.index')}>
                    <Button><Calculator className="h-4 w-4 mr-2" /> New Sale (POS)</Button>
                </Link>
                <Link href={route('purchases.create')}>
                    <Button variant="outline"><Plus className="h-4 w-4 mr-2" /> New Purchase</Button>
                </Link>
            </div>

            {/* --- MONEY FLOW GRAPH --- */}
            <div className="m-4">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg font-medium">Money Flow</CardTitle>
                    </CardHeader>
                    <CardContent className="pl-2">
                        <div className="h-[120px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={moneyFlow} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                                    <XAxis
                                        dataKey="name"
                                        stroke="#888888"
                                        fontSize={12}
                                        tickLine={false}
                                        axisLine={false}
                                    />
                                    <YAxis
                                        stroke="#888888"
                                        fontSize={12}
                                        tickLine={false}
                                        axisLine={false}
                                        tickFormatter={(value) => `$${value}`}
                                    />
                                    <Tooltip
                                        cursor={{ fill: 'transparent' }}
                                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                        formatter={(value: number) => `$${value.toFixed(2)}`}
                                    />
                                    <Line type="monotone" dataKey="sales" name="Sales" stroke="#16a34a" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                                    <Line type="monotone" dataKey="purchases" name="Purchases to Inventory" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* --- STATS CARDS --- */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 m-4">
                {/* SALES CARD */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Total Sales Today
                        </CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">${totalSalesToday.toFixed(2)}</div>
                        <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                            {salesGrowthPercent >= 0 ? (
                                <span className="text-green-600 flex items-center">
                                    <TrendingUp className="h-3 w-3 mr-1" />
                                    +{salesGrowthPercent}%
                                </span>
                            ) : (
                                <span className="text-red-600 flex items-center">
                                    <TrendingDown className="h-3 w-3 mr-1" />
                                    {salesGrowthPercent}%
                                </span>
                            )}
                            <span className="opacity-70">from yesterday</span>
                        </p>
                        <div className="text-xs text-muted-foreground mt-1">
                            {ordersCountToday} orders processed
                        </div>
                    </CardContent>
                </Card>

                {/* PURCHASES CARD */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Purchases (This Month)
                        </CardTitle>
                        <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">${totalPurchasesMonth.toFixed(2)}</div>
                        <p className="text-xs text-muted-foreground mt-1">
                            {purchasesCountMonth} invoices recorded
                        </p>
                    </CardContent>
                </Card>

                {/* WALK-INS CARD */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Walk-in Orders (This Month)</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{walkInCountMonth}</div>
                        <p className="text-xs text-muted-foreground mt-1">
                            Direct sales (no unregistered customer)
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* --- DATA GRID --- */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7 m-4">

                {/* LEFT COLUMN (Sales & Products) - Span 4 */}
                <div className="col-span-4 space-y-4">
                    {/* Recent Sales */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Recent Sales</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Customer</TableHead>
                                        <TableHead>Amount</TableHead>
                                        <TableHead>View</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {recentSales.length > 0 ? recentSales.map((sale) => (
                                        <TableRow key={sale.id}>
                                            <TableCell className="font-medium">{sale.customer?.name || 'Walk-in'}</TableCell>
                                            <TableCell>${sale.total_amount.toFixed(2)}</TableCell>
                                            <TableCell>
                                                <Link href={route('sales.show', sale.id)}>
                                                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                                        <ArrowUpRight className="h-4 w-4" />
                                                    </Button>
                                                </Link>
                                            </TableCell>
                                        </TableRow>
                                    )) : (
                                        <TableRow>
                                            <TableCell colSpan={3} className="text-center text-muted-foreground">No sales today.</TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>

                    {/* Top Selling Products */}
                    <div className="grid gap-4 md:grid-cols-2">
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium flex items-center">
                                    <Package className="h-4 w-4 mr-2 text-blue-500" />
                                    Top Products
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {topProducts.length > 0 ? topProducts.map((item, i) => (
                                        <div key={i} className="flex items-center justify-between text-sm">
                                            <span className="truncate max-w-[120px]" title={item.name}>{item.name}</span>
                                            <span className="font-bold text-muted-foreground">{item.value}</span>
                                        </div>
                                    )) : (
                                        <div className="text-xs text-muted-foreground text-center py-2">No data available</div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium flex items-center">
                                    <Layers className="h-4 w-4 mr-2 text-cyan-500" />
                                    Top Glass
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {topGlass.length > 0 ? topGlass.map((item, i) => (
                                        <div key={i} className="flex items-center justify-between text-sm">
                                            <span className="truncate max-w-[120px]" title={item.name}>{item.name}</span>
                                            <span className="font-bold text-muted-foreground">{item.value}</span>
                                        </div>
                                    )) : (
                                        <div className="text-xs text-muted-foreground text-center py-2">No data available</div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* RIGHT COLUMN (Alerts) - Span 3 */}
                <div className="col-span-3 space-y-4">
                    {/* Low Stock Items */}
                    <Card className="h-full">
                        <CardHeader>
                            <CardTitle className='flex items-center text-amber-600'>
                                <AlertTriangle className="h-5 w-5 mr-2" />
                                Low Stock
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Item</TableHead>
                                        <TableHead className="text-right">Stock</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {lowStockItems.length > 0 ? lowStockItems.map((item, index) => (
                                        <TableRow key={index}>
                                            <TableCell>
                                                <div className="font-medium">{item.name}</div>
                                                <div className="text-xs text-muted-foreground">{item.type}</div>
                                            </TableCell>
                                            <TableCell className='text-right font-bold text-red-500'>
                                                {item.stock}
                                            </TableCell>
                                        </TableRow>
                                    )) : (
                                        <TableRow>
                                            <TableCell colSpan={2} className="text-center text-muted-foreground">All items stocked.</TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}