

import { Alert, AlertDescription, AlertTitle } from '../../components/ui/alert';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import AppLayout from '../../layouts/app-layout';
import { type BreadcrumbItem } from '../../types';
import { Head, useForm, usePage, router } from '@inertiajs/react';
import { ChevronDown, ChevronRight, Calculator, CircleAlert, Plus, Minus, Search, Trash, X, User as UserIcon, Edit2 as EditIcon, Clock, History, Printer, Menu } from 'lucide-react';
import CustomerSelectionDialog from '../../components/POS/CustomerSelectionDialog';
import { Customer } from '../../types';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "../../components/ui/select"
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "../../components/ui/sheet"

import React, { useState, useEffect, useMemo } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '../../components/ui/dialog';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Point of Sale', href: '/pos' },
];

// --- INTERFACES ---
// interface Customer removed to use global type
interface Product { id: number; name: string; price: number; stock: number; type?: 'product'; }
interface GlassStockType { id: number; name: string; cost_per_sq_ft: number; selling_price: number; }

interface GlassInventory {
    id: number;
    glass_stock_type: GlassStockType;
    current_sq_ft: number;
    location: string;
    initial_width_in: number;
    initial_height_in: number;
    initial_sq_ft: number;
}

interface GlassGroup {
    type: 'glass_group';
    id: number; // glass_stock_type_id
    name: string;
    items: GlassInventory[];
    total_sq_ft: number;
    selling_price: number;
}
interface SaleItem {
    id: number;
    inventory_id?: number;
    product_id?: number;
    quantity: number;
    width_in?: number;
    height_in?: number;
    sq_ft_sold?: number;
    unit_price: number;
    total_price: number;
    product?: Product;
    glass_inventory?: GlassInventory & { glass_stock_type: GlassStockType };
}

interface Sale {
    id: number;
    invoice_number?: string | null;
    customer_id: number | null;
    walk_in_name?: string;
    walk_in_mobile?: string;
    total_amount: number;
    paid_amount: number;
    items: SaleItem[];
    created_at: string;
    status: string;
    customer?: Customer;
    discount_amount?: number; // Added optional
}

interface PageProps {
    customers: Customer[];
    products: Product[];
    glassInventory: GlassInventory[]; // Added
    sale?: Sale;
    recentSales?: Sale[];
    heldOrders?: Sale[];
    flash?: { message?: string; receipt_sale?: any };
    errors: Record<string, string>;
}

import { useReactToPrint } from 'react-to-print';
import { Receipt } from '../../components/POS/Receipt';
import { toast } from 'sonner';


type CartItem = {
    uid: string;
    type: 'glass' | 'product';
    id: number;
    name: string;
    unit_price: number;
    total_price: number;
    quantity: number; // Used for products OR glass pcs
} & ({
    type: 'product';
    stock: number;
} | {
    type: 'glass';
    inventory_id: number;
    width_in: number;
    height_in: number;
    sq_ft_sold: number; // total sq_ft_sold (area * pcs)
    max_sq_ft: number;
});

// Modal state now asks for dimensions AND quantity
interface GlassModalState {
    open: boolean;
    inventory?: GlassInventory;
    group?: GlassGroup; // Added for smart selection
    width: string; // in inches
    height: string; // in inches
    quantity: string; // number of pieces
    price_per_sq_ft: string;
}

export default function Pos() {
    const { customers, glassInventory, products, flash, errors: pageErrors, sale, recentSales = [], heldOrders = [] } = usePage().props as PageProps;

    const getInitialCart = (): CartItem[] => {
        if (!sale) return [];
        return sale.items.map((item) => {
            if (item.product_id) {
                const prod = products.find(p => p.id === item.product_id);
                return {
                    uid: `p_${item.product_id}_${item.id}`,
                    type: 'product',
                    id: item.product_id!,
                    name: prod ? prod.name : 'Unknown Product',
                    unit_price: item.unit_price,
                    total_price: item.total_price,
                    quantity: item.quantity,
                    stock: prod ? prod.stock : 9999, // Use current (restored) stock
                };
            } else {
                // Glass
                const invId = item.inventory_id!;
                const inv = glassInventory.find(i => i.id === invId); // Find in RESTORED inventory list

                // If not found in restored list (should not happen if backend logic is correct), fallback to item's eager loaded data
                const stockName = inv
                    ? inv.glass_stock_type.name
                    : (item.glass_inventory?.glass_stock_type?.name || 'Glass');

                const maxSqFt = inv ? inv.current_sq_ft : ((item.sq_ft_sold || 0) + 0.1);

                return {
                    uid: `g_${invId}_${item.id}`,
                    type: 'glass',
                    id: invId,
                    inventory_id: invId,
                    name: `Sheet #${invId}: ${stockName} (${item.quantity} pcs @ ${item.width_in}" x ${item.height_in}")`,
                    unit_price: item.unit_price,
                    total_price: item.total_price,
                    quantity: item.quantity,
                    width_in: item.width_in!,
                    height_in: item.height_in!,
                    sq_ft_sold: item.sq_ft_sold!,
                    max_sq_ft: maxSqFt,
                };
            }
        });
    };

    const [cart, setCart] = useState<CartItem[]>(getInitialCart());
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState<'all' | 'product' | 'glass'>('all');
    const [expandedGroups, setExpandedGroups] = useState<number[]>([]);

    const [glassModal, setGlassModal] = useState<GlassModalState>({
        open: false,
        width: '',
        height: '',
        quantity: '1', // Default to 1 piece
        price_per_sq_ft: ''
    });

    const [customerDialogOpen, setCustomerDialogOpen] = useState(false);
    const [showCustomerDetails, setShowCustomerDetails] = useState(false);
    const [discountAmount, setDiscountAmount] = useState(0);
    const [isManualDiscount, setIsManualDiscount] = useState(false);

    // Printing Logic
    const componentRef = React.useRef<HTMLDivElement>(null);
    const [receiptData, setReceiptData] = useState<any>(null);

    // Update cart and form when 'sale' prop changes (e.g. Resume Order)
    useEffect(() => {
        if (sale) {
            setCart(getInitialCart());
            // Also set customer if exists
            if (sale.customer_id) {
                setData('customer_id', sale.customer_id.toString());
            } else if (sale.walk_in_name) {
                setData('walk_in_name', sale.walk_in_name);
            }
        } else {
            // New Sale - clear
            setCart([]);
            reset(); // Reset form
        }
    }, [sale]);

    // Initial load effect
    useEffect(() => {
        if (sale && cart.length === 0) {
            setCart(getInitialCart());
        }
    }, []);

    const handlePrint = useReactToPrint({
        contentRef: componentRef,
        onAfterPrint: () => setReceiptData(null), // Clear after print
    });

    useEffect(() => {

        if (flash?.message) {
            toast.success(flash.message);
        }
    }, [flash?.message]);

    useEffect(() => {
        if (flash?.receipt_sale) {
            setReceiptData(flash.receipt_sale);
            // Short timeout to allow React to render the receipt before printing
            // Wait, handlePrint calls immediately? 
            // useReactToPrint requires the ref to be attached. 
            // We set data, let it render, then trigger.
            // But we need to know WHEN it's rendered. 
            // Typically we can rely on a small timeout or a secondary effect.
        }
    }, [flash?.receipt_sale]);

    useEffect(() => {
        if (receiptData && componentRef.current) {
            handlePrint();
        }
    }, [receiptData]);

    const { data, setData, post, put, processing, errors, reset, transform } = useForm({
        customer_id: sale ? (sale.customer_id ? String(sale.customer_id) : 'walk-in') : 'walk-in',
        paid_amount: sale?.paid_amount || 0.00,
        total_amount: sale?.total_amount || 0.00,
        notes: '', // Notes field not in previous useForm but requested in update. Assuming notes is not in form UI yet or unused.
        // Wait, controller uses input('notes'). I should add it if it was there? 
        // Looking at previous views, `notes` WAS in useForm.
        items: [] as any[],
        walk_in_name: sale?.walk_in_name || '',
        walk_in_mobile: sale?.walk_in_mobile || '',
        discount_amount: sale?.discount_amount || 0,
    });

    // ... (filteredInventory and cartTotal memos are unchanged) ...
    const filteredItems = useMemo(() => {
        const lowerSearch = searchTerm.toLowerCase();
        let results: (Product | GlassGroup)[] = [];

        // 1. Filter Products
        if (filterType === 'all' || filterType === 'product') {
            const prods = products.map(p => ({ ...p, type: 'product' as const }))
                .filter(p => p.name.toLowerCase().includes(lowerSearch));
            results = [...results, ...prods];
        }

        // 2. Filter Glass Items then Group
        if (filterType === 'all' || filterType === 'glass') {
            const filteredGlass = glassInventory.filter(inv =>
                inv.glass_stock_type.name.toLowerCase().includes(lowerSearch) ||
                inv.location?.toLowerCase().includes(lowerSearch)
            );

            // Group by glass_stock_type_id
            const groups: Record<number, GlassGroup> = {};
            filteredGlass.forEach(inv => {
                const stockId = inv.glass_stock_type.id;
                if (!groups[stockId]) {
                    groups[stockId] = {
                        type: 'glass_group',
                        id: stockId,
                        name: inv.glass_stock_type.name,
                        items: [],
                        total_sq_ft: 0,
                        selling_price: inv.glass_stock_type.selling_price
                    };
                }
                groups[stockId].items.push(inv);
                groups[stockId].total_sq_ft += inv.current_sq_ft;
            });

            const glassGroups = Object.values(groups);
            results = [...results, ...glassGroups];
        }

        return results;
    }, [searchTerm, glassInventory, products, filterType]);

    const toggleGroup = (id: number) => {
        setExpandedGroups(prev =>
            prev.includes(id) ? prev.filter(g => g !== id) : [...prev, id]
        );
    };

    const cartTotal = useMemo(() => cart.reduce((acc, item) => acc + item.total_price, 0), [cart]);

    // Calculate Discount
    useEffect(() => {
        // If manual override is active, do NOT auto-recalculate based on cart total
        // However, we might want to cap it if it exceeds total? Maybe not enforcement while typing, but on submit/blur.
        // For now, if manual, we just trust the state.
        if (isManualDiscount) return;

        let discount = 0;
        if (data.customer_id && data.customer_id !== 'walk-in') {
            const customer = customers.find(c => String(c.id) === data.customer_id);
            if (customer) {
                if (customer.discount_type === 'percentage') {
                    discount = cartTotal * ((customer.discount_value || 0) / 100);
                } else if (customer.discount_type === 'fixed') {
                    discount = customer.discount_value || 0;
                }
            }
        }
        // Cap discount
        if (discount > cartTotal) discount = cartTotal;
        setDiscountAmount(parseFloat(discount.toFixed(2)));
    }, [data.customer_id, cartTotal, customers, isManualDiscount]); // added isManualDiscount dependency though early return handles it

    useEffect(() => {
        const finalTotal = parseFloat(Math.max(0, cartTotal - discountAmount).toFixed(2));
        // We set paid_amount to finalTotal by default for convenience, user can change logic if needed
        setData(d => ({
            ...d,
            total_amount: finalTotal,
            paid_amount: finalTotal,
            items: cart,
            discount_amount: discountAmount
        }));
    }, [cartTotal, cart, discountAmount]);

    const handleAddProduct = (product: Product) => {
        const existing = cart.find(item => item.type === 'product' && item.id === product.id);

        if (existing && existing.type === 'product') {
            if (existing.quantity >= product.stock) {
                alert("No more stock available.");
                return;
            }
            setCart(cart.map(item =>
                item.uid === existing.uid
                    ? { ...item, quantity: item.quantity + 1, total_price: parseFloat(((item.quantity + 1) * item.unit_price).toFixed(2)) }
                    : item
            ));
        } else {
            setCart(prev => [
                ...prev,
                {
                    uid: `p_${product.id}_${Date.now()}`,
                    type: 'product',
                    id: product.id,
                    name: product.name,
                    unit_price: product.price,
                    quantity: 1,
                    total_price: parseFloat(product.price.toFixed(2)),
                    stock: product.stock,
                }
            ]);
        }
    };

    const handleAddGlass = (inventory: GlassInventory) => {
        setGlassModal({
            open: true,
            inventory,
            width: '',
            height: '',
            quantity: '1',
            price_per_sq_ft: inventory.glass_stock_type.selling_price.toString()
        });
    };

    // New handler for adding via Group (Smart Select)
    const handleAddGlassGroup = (group: GlassGroup) => {
        setGlassModal({
            open: true,
            group, // Store the group
            width: '',
            height: '',
            quantity: '1',
            price_per_sq_ft: group.selling_price.toString()
        });
    };

    // --- FINAL, SIMPLIFIED GLASS CONFIRMATION ---
    const handleConfirmGlassAdd = () => {
        const { inventory, group, width, height, quantity, price_per_sq_ft } = glassModal;
        // Require either inventory OR group
        if ((!inventory && !group) || !price_per_sq_ft || !width || !height || !quantity) {
            alert("Please fill in all fields: Width, Height, and Quantity.");
            return;
        }

        const price = parseFloat(price_per_sq_ft);
        const customerWidth = parseFloat(width);
        const customerHeight = parseFloat(height);
        const pcs = parseInt(quantity);

        const area_per_piece = (customerWidth * customerHeight) / 144;
        const total_area_sold = area_per_piece * pcs;

        // Helper: Calculate remaining area for an inventory item considering what's already in the cart
        const getEffectiveRemainingArea = (inv: GlassInventory) => {
            const inCart = cart.filter(c => c.type === 'glass' && c.inventory_id === inv.id);
            const reservedArea = inCart.reduce((acc, c) => acc + (c as any).sq_ft_sold, 0);
            return Math.max(0, inv.current_sq_ft - reservedArea);
        };

        const newCartItems: CartItem[] = [];

        if (inventory) {
            // Direct selection
            const effectiveArea = getEffectiveRemainingArea(inventory);
            const requiredArea = area_per_piece * pcs;

            if (requiredArea > effectiveArea + 0.01) {
                alert(`Error: Not enough AREA. Requested ${requiredArea.toFixed(2)} sq.ft, but only ${effectiveArea.toFixed(2)} sq.ft is available on this sheet (considering items already in cart).`);
                return;
            }

            const roundedTotalPrice = parseFloat((requiredArea * price).toFixed(2));

            newCartItems.push({
                uid: `g_${inventory.id}_${Date.now()}`,
                type: 'glass',
                id: inventory.id,
                inventory_id: inventory.id,
                name: `Sheet #${inventory.id}: ${inventory.glass_stock_type.name} (${pcs} pcs @ ${customerWidth}" x ${customerHeight}")`,
                unit_price: price,
                width_in: customerWidth,
                height_in: customerHeight,
                quantity: pcs,
                sq_ft_sold: requiredArea,
                total_price: roundedTotalPrice,
                max_sq_ft: inventory.current_sq_ft,
            });
        } else if (group) {
            // Smart selection (Group) - Multi-sheet Aware

            // 1. Prepare candidates with effective area
            let candidates = group.items.map(item => ({
                ...item,
                effective_area: getEffectiveRemainingArea(item)
            })).filter(c => c.effective_area >= area_per_piece); // Must fit at least one piece

            // 2. Sort candidates: Smallest Sufficient First (Best Fit Strategy)
            candidates.sort((a, b) => a.effective_area - b.effective_area);

            let pieces_needed = pcs;
            const allocation: Record<number, number> = {}; // inventory_id -> count

            // 3. Greedy Allocation
            for (let i = 0; i < pcs; i++) {
                // Find first candidate that fits ONE piece
                const bestFitIndex = candidates.findIndex(c => c.effective_area >= area_per_piece);

                if (bestFitIndex === -1) {
                    alert(`Error: Cannot fulfill the entire order of ${pcs} pieces. Only ${pcs - pieces_needed} pieces could be matched to available stock.`);
                    return;
                }

                const bestFit = candidates[bestFitIndex];

                // Allocate
                if (!allocation[bestFit.id]) allocation[bestFit.id] = 0;
                allocation[bestFit.id]++;

                // Update candidate's effective area locally for next iteration
                candidates[bestFitIndex].effective_area -= area_per_piece;

                pieces_needed--;
                candidates.sort((a, b) => a.effective_area - b.effective_area);
            }

            // 4. Create Cart Items from Allocation
            for (const [invIdStr, count] of Object.entries(allocation)) {
                const invId = parseInt(invIdStr);
                const inv = group.items.find(i => i.id === invId)!;
                const totalArea = count * area_per_piece;

                newCartItems.push({
                    uid: `g_${invId}_${Date.now()}_${Math.random()}`,
                    type: 'glass',
                    id: invId,
                    inventory_id: invId,
                    name: `Sheet #${invId}: ${inv.glass_stock_type.name} (${count} pcs @ ${customerWidth}" x ${customerHeight}")`,
                    unit_price: price,
                    width_in: customerWidth,
                    height_in: customerHeight,
                    quantity: count,
                    sq_ft_sold: totalArea,
                    total_price: parseFloat((totalArea * price).toFixed(2)),
                    max_sq_ft: inv.current_sq_ft,
                });
            }

        } else {
            return; // Should not happen
        }

        // Add to cart
        setCart(prev => [...prev, ...newCartItems]);
        setGlassModal({ open: false, width: '', height: '', quantity: '1', price_per_sq_ft: '20.00' });
    };
    // --- END OF FINAL HANDLER ---

    const handleRemoveItem = (uid: string) => {
        setCart(prev => prev.filter(item => item.uid !== uid));
    };

    const handleSubmit = (e: React.FormEvent, action: 'complete' | 'hold' = 'complete') => {
        e.preventDefault();
        if (cart.length === 0) {
            alert("Cart is empty.");
            return;
        }
        if (action === 'complete' && !data.customer_id) {
            alert("Please select a customer.");
            return;
        }

        // Use Inertia's transform to inject the action into the payload just for this request
        transform((data) => ({
            ...data,
            action: action
        }));

        const options = {
            onSuccess: () => {
                setCart([]);
                reset();
                if (action === 'hold') toast.success("Order held successfully.");
            }
        };

        if (sale) {
            put(route('pos.update', sale.id), options);
        } else {
            post(route('pos.store'), options);
        }
    };

    // --- Memoized calculation for the modal UI ---
    const modalCalcs = useMemo(() => {
        const w = parseFloat(glassModal.width) || 0;
        const h = parseFloat(glassModal.height) || 0;
        const q = parseInt(glassModal.quantity) || 0;
        const p = parseFloat(glassModal.price_per_sq_ft) || 0;

        const area_per_piece = (w * h) / 144;
        const total_area = area_per_piece * q;
        const total_cost = parseFloat((total_area * p).toFixed(2));

        return { total_area, total_cost };
    }, [glassModal.width, glassModal.height, glassModal.quantity, glassModal.price_per_sq_ft]);

    return (
        <AppLayout
            breadcrumbs={breadcrumbs}
            header={
                <div className="flex items-center gap-2">
                    {/* --- HELD ORDERS SHEET --- */}
                    <Sheet>
                        <SheetTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-9 w-9 text-amber-600 hover:text-amber-700 hover:bg-amber-50 relative">
                                <Clock className="h-5 w-5" />
                                {heldOrders.length > 0 && (
                                    <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-amber-500 ring-1 ring-white" />
                                )}
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="right" className="w-[400px] sm:w-[540px] overflow-y-auto">
                            <SheetHeader>
                                <SheetTitle className="flex items-center gap-2">
                                    <Clock className="h-5 w-5 text-amber-600" />
                                    Held Orders
                                </SheetTitle>
                                <SheetDescription>Resume pending sales.</SheetDescription>
                            </SheetHeader>

                            {heldOrders.length === 0 ? (
                                <p className="text-center text-muted-foreground mt-8">No held orders.</p>
                            ) : (
                                <div className='mt-6 grid gap-3'>
                                    {heldOrders.map(order => (
                                        <div key={order.id} className='flex items-center justify-between p-3 rounded-md bg-amber-50/50 dark:bg-amber-950/10 border border-amber-200 dark:border-amber-800 shadow-sm'>
                                            <div className='flex flex-col'>
                                                <span className='font-bold text-sm'>
                                                    {order.invoice_number ? `Invoice #${order.invoice_number}` : `Held Order`}
                                                </span>
                                                <span className='text-xs text-muted-foreground'>
                                                    {new Date(order.created_at).toLocaleString()}
                                                </span>
                                                <span className='text-xs text-muted-foreground'>
                                                    {order.customer?.name || order.walk_in_name || 'Walk-in'}
                                                </span>
                                                <span className='text-xs font-semibold mt-1'>
                                                    {order.items.length} items • ${order.total_amount.toFixed(2)}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                                                    onClick={() => {
                                                        if (confirm('Are you sure you want to remove this held order? Inventory will be restored.')) {
                                                            router.delete(route('sales.destroy', order.id));
                                                        }
                                                    }}
                                                    title="Remove Order"
                                                >
                                                    <Trash className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    onClick={() => router.visit(route('pos.edit', order.id))}
                                                    className="bg-amber-500 hover:bg-amber-600 text-white"
                                                >
                                                    Resume
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </SheetContent>
                    </Sheet>

                    {/* --- RECENT ORDERS SHEET --- */}
                    <Sheet>
                        <SheetTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-9 w-9">
                                <History className="h-5 w-5" />
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="right" className="w-[400px] sm:w-[540px] overflow-y-auto">
                            <SheetHeader>
                                <SheetTitle className="flex items-center gap-2">
                                    <History className="h-5 w-5" />
                                    Recent Sales
                                </SheetTitle>
                                <SheetDescription>View latest transactions.</SheetDescription>
                            </SheetHeader>

                            <div className='mt-6 space-y-3'>
                                {recentSales.map(s => (
                                    <div key={s.id} className='flex items-center justify-between p-3 rounded-md bg-white dark:bg-slate-900 border shadow-sm'>
                                        <div className='flex flex-col'>
                                            <span className='font-bold text-sm'>
                                                {s.invoice_number ? `Invoice #${s.invoice_number}` : `Order #${s.id}`}
                                            </span>
                                            <span className='text-xs text-muted-foreground'>
                                                {new Date(s.created_at).toLocaleTimeString()} • {s.customer?.name || s.walk_in_name || 'Walk-in'}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="font-bold text-sm">${s.total_amount.toFixed(2)}</span>
                                            <Button
                                                size="icon"
                                                variant="ghost"
                                                className="h-8 w-8 text-muted-foreground hover:text-primary"
                                                onClick={() => setReceiptData(s)}
                                            >
                                                <Printer className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                                {recentSales.length === 0 && <p className="text-sm text-muted-foreground mt-4 text-center">No recent sales.</p>}
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
            }
        >
            <Head title="Point of Sale" />

            {/* Error & Success Alerts */}
            {/* Error Alerts */}
            {(Object.keys(errors).length > 0 || Object.keys(pageErrors).length > 0) && (
                <Alert className='m-4' variant="destructive">
                    <CircleAlert className="h-4 w-4" />
                    <AlertTitle>Error!</AlertTitle>
                    <AlertDescription>
                        <ul>
                            {Object.values(errors).map((msg, i) => <li key={i}>{msg}</li>)}
                            {Object.values(pageErrors).map((msg, i) => <li key={i}>{msg}</li>)}
                        </ul>
                    </AlertDescription>
                </Alert>
            )}

            <div className='flex flex-col lg:flex-row p-4 gap-4'>
                {/* --- LEFT SIDE: INVENTORY --- */}
                <div className='lg:w-7/12'>
                    <div className='p-4 border rounded-lg shadow-md bg-white dark:bg-slate-900'>
                        <div className="flex items-center gap-2 mb-4">
                            <h3 className='text-lg font-semibold mr-auto'>Inventory</h3>
                            <div className="flex gap-1">
                                <Button
                                    size="sm"
                                    variant={filterType === 'all' ? 'default' : 'outline'}
                                    onClick={() => setFilterType('all')}
                                    className="h-7 text-xs"
                                >
                                    All
                                </Button>
                                <Button
                                    size="sm"
                                    variant={filterType === 'product' ? 'default' : 'outline'}
                                    onClick={() => setFilterType('product')}
                                    className="h-7 text-xs"
                                >
                                    Products
                                </Button>
                                <Button
                                    size="sm"
                                    variant={filterType === 'glass' ? 'default' : 'outline'}
                                    onClick={() => setFilterType('glass')}
                                    className="h-7 text-xs"
                                >
                                    Glass
                                </Button>
                            </div>
                        </div>

                        <div className="relative">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                type="search"
                                autoFocus
                                placeholder={`Search ${filterType === 'all' ? 'items' : filterType === 'product' ? 'products' : 'glass'}...`}
                                className="pl-8 w-full"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        if (filteredItems.length === 1 && filteredItems[0].type === 'product') {
                                            handleAddProduct(filteredItems[0] as Product);
                                            setSearchTerm('');
                                        }
                                    }
                                }}
                            />
                        </div>
                        <div className='mt-4 max-h-[60vh] overflow-y-auto'>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-[40px]"></TableHead>
                                        <TableHead>Item</TableHead>
                                        <TableHead>Stock</TableHead>
                                        <TableHead>Action</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredItems.map(item => {
                                        if (item.type === 'product') {
                                            return (
                                                <TableRow key={`p-${item.id}`}>
                                                    <TableCell></TableCell>
                                                    <TableCell className="font-medium">{item.name}</TableCell>
                                                    <TableCell>{item.stock} in stock</TableCell>
                                                    <TableCell>
                                                        <Button size="sm" onClick={() => handleAddProduct(item as Product)}>
                                                            <Plus className='h-4 w-4' />
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        } else {
                                            // Glass Group
                                            const group = item as GlassGroup;
                                            const isExpanded = expandedGroups.includes(group.id);
                                            return (
                                                <React.Fragment key={`g-group-${group.id}`}>
                                                    <TableRow className="bg-slate-50 dark:bg-slate-900/50 cursor-pointer" onClick={() => toggleGroup(group.id)}>
                                                        <TableCell>
                                                            {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                                                        </TableCell>
                                                        <TableCell className="font-semibold">{group.name}</TableCell>
                                                        <TableCell>{group.items.length} sheets ({group.total_sq_ft.toFixed(2)} sq.ft total)</TableCell>
                                                        <TableCell onClick={(e) => e.stopPropagation()}>
                                                            <Button size="sm" onClick={() => handleAddGlassGroup(group)}>
                                                                Add
                                                            </Button>
                                                        </TableCell>
                                                    </TableRow>
                                                    {isExpanded && group.items.map(glass => (
                                                        <TableRow key={`g-item-${glass.id}`} className="bg-slate-100 dark:bg-slate-800 border-b-0">
                                                            <TableCell></TableCell>
                                                            <TableCell className="pl-8 text-sm">
                                                                <span className="text-muted-foreground">ID: {glass.id}</span>
                                                                {glass.current_sq_ft < glass.initial_sq_ft && (
                                                                    <Badge variant="destructive" className="ml-2 text-xs h-5">Offcut</Badge>
                                                                )}
                                                            </TableCell>
                                                            <TableCell className="text-sm">
                                                                {glass.current_sq_ft.toFixed(2)} sq.ft
                                                                <span className="text-xs text-muted-foreground block">
                                                                    Orig: {glass.initial_width_in}" x {glass.initial_height_in}"
                                                                </span>
                                                            </TableCell>
                                                            <TableCell>
                                                                <Button size="sm" variant="secondary" onClick={() => handleAddGlass(glass)}>
                                                                    Pick
                                                                </Button>
                                                            </TableCell>
                                                        </TableRow>
                                                    ))}
                                                </React.Fragment>
                                            );
                                        }
                                    })}
                                </TableBody>
                            </Table>
                        </div>
                    </div>



                </div>

                {/* --- RIGHT SIDE: CART & CHECKOUT --- */}
                <div className='lg:w-5/12'>
                    <form onSubmit={handleSubmit} className='p-4 border rounded-lg shadow-md bg-white dark:bg-slate-900 space-y-4'>
                        <h3 className='text-lg font-semibold'>New Sale</h3>
                        {/* Cart Items */}
                        <div className='max-h-[40vh] overflow-y-auto border rounded-md'>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="sticky top-0 z-10 bg-white dark:bg-slate-900">Item</TableHead>
                                        <TableHead className="sticky top-0 z-10 bg-white dark:bg-slate-900">Qty/Size</TableHead>
                                        <TableHead className="sticky top-0 z-10 bg-white dark:bg-slate-900">Total</TableHead>
                                        <TableHead className="sticky top-0 z-10 bg-white dark:bg-slate-900">Act</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {cart.length === 0 && <TableRow><TableCell colSpan={4} className='text-center'>Cart is empty</TableCell></TableRow>}
                                    {cart.map((item) => (
                                        <TableRow key={item.uid}>
                                            <TableCell>
                                                <div className="flex flex-col">
                                                    <span className="font-medium text-sm truncate max-w-[150px]" title={item.name}>
                                                        {item.type === 'product' ? item.name : item.name.split(':')[1]?.split('(')[0]?.trim() || item.name}
                                                    </span>
                                                    {item.type === 'glass' && (
                                                        <span className="text-[10px] text-muted-foreground">
                                                            Sheet #{item.inventory_id} <br />
                                                            {item.quantity} pcs @ {item.width_in}" x {item.height_in}"
                                                        </span>
                                                    )}
                                                    {item.type === 'product' && (
                                                        <span className="text-[10px] text-muted-foreground">
                                                            Product ID: {item.id}
                                                        </span>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                {item.type === 'product' ? (
                                                    <div className="flex items-center gap-1">
                                                        <Input
                                                            type="number"
                                                            min="1"
                                                            max={item.stock}
                                                            className="w-12 h-6 text-xs p-1"
                                                            value={item.quantity}
                                                            onChange={(e) => {
                                                                const val = parseInt(e.target.value);
                                                                if (!isNaN(val) && val > 0) {
                                                                    if (val > item.stock) {
                                                                        alert(`Only ${item.stock} in stock.`);
                                                                        return;
                                                                    }
                                                                    setCart(prev => prev.map(p =>
                                                                        p.uid === item.uid
                                                                            ? { ...p, quantity: val, total_price: parseFloat((val * p.unit_price).toFixed(2)) }
                                                                            : p
                                                                    ));
                                                                }
                                                            }}
                                                        />
                                                    </div>
                                                ) : (
                                                    <div className="flex flex-col">
                                                        <span className="text-xs font-semibold">{item.sq_ft_sold.toFixed(2)} sq.ft</span>
                                                    </div>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <div className="relative w-24">
                                                    <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">$</span>
                                                    <Input
                                                        type="number"
                                                        min="0"
                                                        step="0.01"
                                                        className="pl-5 pr-2 h-8 text-right font-mono text-sm"
                                                        value={item.total_price}
                                                        onChange={(e) => {
                                                            const val = parseFloat(e.target.value);
                                                            if (!isNaN(val) && val >= 0) {
                                                                setCart(prev => prev.map(p => {
                                                                    if (p.uid === item.uid) {
                                                                        // Recalculate unit price so future qty changes respect the new rate
                                                                        const divisor = p.type === 'product' ? p.quantity : p.sq_ft_sold;
                                                                        const newUnitPrice = divisor > 0 ? parseFloat((val / divisor).toFixed(2)) : 0;
                                                                        return { ...p, total_price: val, unit_price: newUnitPrice };
                                                                    }
                                                                    return p;
                                                                }));
                                                            } else if (e.target.value === '') {
                                                                // Allow empty while typing, temporary (sets to 0 internally or handle handle logic)
                                                                // React number inputs controlled needs valid number usually.
                                                                // For simplicity, we might just keep the old value if invalid, OR handle string intermediate.
                                                                // But here we are mapping directly to state.
                                                                // Let's set to 0 if empty to avoid NaN issues, user can type over.
                                                                setCart(prev => prev.map(p => p.uid === item.uid ? { ...p, total_price: 0, unit_price: 0 } : p));
                                                            }
                                                        }}
                                                        onFocus={(e) => e.target.select()}
                                                    />
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Button type="button" variant="destructive" size="icon" onClick={() => handleRemoveItem(item.uid)}>
                                                    <Trash className='h-4 w-4' />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>

                        {/* Customer */}
                        <div className='gap-1.5 space-y-3'>
                            {/* Customer Header / Compact View */}
                            <div className="flex items-center justify-between p-2 border rounded-md bg-white dark:bg-slate-900 shadow-sm">
                                <div className="flex items-center gap-2 overflow-hidden">
                                    <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${data.customer_id === 'walk-in' ? 'bg-slate-200 dark:bg-slate-700' : 'bg-blue-100 dark:bg-blue-800 text-blue-600'}`}>
                                        <UserIcon className="h-4 w-4" />
                                    </div>
                                    <div className="flex flex-col truncate">
                                        <div className="flex items-center gap-2">
                                            <span className="font-semibold text-sm truncate">
                                                {data.customer_id === 'walk-in'
                                                    ? ((data as any).walk_in_name || 'Walk-in Customer')
                                                    : customers.find(c => String(c.id) === data.customer_id)?.name
                                                }
                                            </span>
                                            {data.customer_id !== 'walk-in' && (() => {
                                                const c = customers.find(c => String(c.id) === data.customer_id);
                                                if (c && (c.discount_value || 0) > 0) {
                                                    return (
                                                        <Badge variant="secondary" className="h-4 text-[10px] px-1 bg-green-100 text-green-700 hover:bg-green-100">
                                                            {c.discount_type === 'percentage' ? `${c.discount_value}%` : `$${c.discount_value}`} Off
                                                        </Badge>
                                                    );
                                                }
                                                return null;
                                            })()}
                                        </div>
                                        <span className="text-xs text-muted-foreground truncate">
                                            {data.customer_id === 'walk-in'
                                                ? 'Click "Details" to add info'
                                                : customers.find(c => String(c.id) === data.customer_id)?.phone || 'No phone'
                                            }
                                        </span>
                                    </div>
                                </div>
                                <div className="flex gap-1">
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        type="button"
                                        onClick={() => setCustomerDialogOpen(true)}
                                        className="h-8 text-xs"
                                    >
                                        Change
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="ghost"
                                        type="button"
                                        onClick={() => setShowCustomerDetails(!showCustomerDetails)}
                                        className="h-8 w-8 p-0"
                                        title={showCustomerDetails ? "Hide Details" : "Show Details"}
                                    >
                                        {showCustomerDetails ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                                    </Button>
                                </div>
                            </div>

                            {/* Collapsible Details Section */}
                            {showCustomerDetails && (
                                <div className="mt-2 space-y-2 animate-in fade-in slide-in-from-top-2 duration-200">
                                    {data.customer_id === 'walk-in' ? (
                                        <div className="p-3 border border-dashed rounded-md bg-slate-50 dark:bg-slate-800/50">
                                            <p className="text-xs text-muted-foreground mb-2">Walk-in Details (Optional)</p>
                                            <div className="grid grid-cols-2 gap-2">
                                                <div className="space-y-1.5">
                                                    <Label className="text-xs">Name</Label>
                                                    <Input
                                                        placeholder="Name"
                                                        className="h-8"
                                                        value={(data as any).walk_in_name}
                                                        onChange={e => setData('walk_in_name', e.target.value)}
                                                    />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <Label className="text-xs">Mobile</Label>
                                                    <Input
                                                        placeholder="Mobile"
                                                        className="h-8"
                                                        value={(data as any).walk_in_mobile}
                                                        onChange={e => setData('walk_in_mobile', e.target.value)}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="p-3 border rounded-md bg-blue-50/50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
                                            <div className="flex justify-between items-start">
                                                <div className="text-sm">
                                                    <p><span className="font-semibold">Email:</span> {customers.find(c => String(c.id) === data.customer_id)?.email || 'N/A'}</p>
                                                    <p><span className="font-semibold">Address:</span> {customers.find(c => String(c.id) === data.customer_id)?.address || 'N/A'}</p>
                                                </div>
                                                <Button
                                                    size="icon"
                                                    variant="ghost"
                                                    className="h-6 w-6 text-muted-foreground hover:text-destructive"
                                                    onClick={() => setData('customer_id', 'walk-in')}
                                                    title="Clear Customer"
                                                >
                                                    <X className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            <CustomerSelectionDialog
                                open={customerDialogOpen}
                                onOpenChange={setCustomerDialogOpen}
                                customers={customers}
                                onSelect={(customer) => {
                                    setData('customer_id', String(customer.id));
                                    setData(d => ({ ...d, walk_in_name: '', walk_in_mobile: '' }));
                                    setShowCustomerDetails(false); // Auto-collapse on selection
                                    setIsManualDiscount(false); // Reset manual override when customer changes
                                }}
                            />
                        </div>

                        {/* Totals */}
                        <div className='space-y-2 pt-4'>
                            <div className='flex justify-between text-lg font-semibold'>
                                <span>Total</span>
                                <span>${cartTotal.toFixed(2)}</span>
                            </div>
                            <div className={`flex justify-between items-center text-sm ${discountAmount > 0 ? 'text-green-600 font-medium' : 'text-muted-foreground'}`}>
                                <div className="flex items-center gap-2">
                                    <span>Discount</span>
                                    <Badge
                                        variant="outline"
                                        className="cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 px-2 py-0.5 h-auto text-[10px] font-normal text-muted-foreground border-dashed"
                                        onClick={() => {
                                            setDiscountAmount(0);
                                            setIsManualDiscount(true);
                                        }}
                                        title="Clear Discount"
                                    >
                                        0 Discount
                                    </Badge>
                                </div>
                                <div className="flex items-center gap-1">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon"
                                        className="h-7 w-7"
                                        onClick={() => {
                                            const newVal = Math.max(0, discountAmount - 1);
                                            setDiscountAmount(newVal);
                                            setIsManualDiscount(true);
                                        }}
                                        tabIndex={-1}
                                    >
                                        <Minus className="h-3 w-3" />
                                    </Button>

                                    <div className="relative">
                                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs">-$</span>
                                        <Input
                                            id="discount-input"
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            className={`h-7 w-20 text-right pl-5 pr-2 ${discountAmount > 0 ? 'text-green-600 font-medium' : ''}`}
                                            value={discountAmount}
                                            onChange={(e) => {
                                                const val = parseFloat(e.target.value);
                                                if (!isNaN(val)) {
                                                    setDiscountAmount(val);
                                                    setIsManualDiscount(true);
                                                } else if (e.target.value === '') {
                                                    setDiscountAmount(0);
                                                    setIsManualDiscount(true);
                                                }
                                            }}
                                            onClick={(e) => (e.target as HTMLInputElement).select()}
                                        />
                                    </div>

                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon"
                                        className="h-7 w-7"
                                        onClick={() => {
                                            const newVal = discountAmount + 1;
                                            setDiscountAmount(newVal);
                                            setIsManualDiscount(true);
                                        }}
                                        tabIndex={-1}
                                    >
                                        <Plus className="h-3 w-3" />
                                    </Button>
                                </div>
                            </div>
                            <div className='flex justify-between items-center'>
                                <Label htmlFor='paid_amount' className='text-base'>Paid Amount</Label>
                                <Input
                                    id='paid_amount'
                                    type='number'
                                    step="0.01"
                                    className='w-32'
                                    value={data.paid_amount}
                                    onChange={e => setData('paid_amount', parseFloat(e.target.value) || 0)}
                                />
                            </div>

                            <div className='flex justify-between text-base font-semibold'>
                                {(() => {
                                    const netTotal = Math.max(0, cartTotal - discountAmount);
                                    const balance = data.paid_amount - netTotal;
                                    const isDue = balance < 0; // Floating point safety? Usually okay for display logic. Fixed below.
                                    // Use epsilon or simple checking? toFixed handles rounding.

                                    // Let's rely on fixed string for comparison to avoid -0.00 issues
                                    const absBalance = Math.abs(balance).toFixed(2);

                                    if (balance >= -0.005) { // Effectively >= 0
                                        return (
                                            <>
                                                <span className="text-green-600">Change</span>
                                                <span className="text-green-600">${absBalance}</span>
                                            </>
                                        );
                                    } else {
                                        return (
                                            <>
                                                <span className="text-red-600">Due</span>
                                                <span className="text-red-600">${absBalance}</span>
                                            </>
                                        );
                                    }
                                })()}
                            </div>
                        </div>



                        {/* Submit & Hold */}
                        <div className="grid grid-cols-4 gap-2">
                            <Button
                                disabled={processing || cart.length === 0}
                                type="button"
                                variant="outline"
                                onClick={(e) => handleSubmit(e, 'hold')}
                                className='text-amber-600 border-amber-200 hover:bg-amber-50'
                            >
                                Hold
                            </Button>
                            <Button
                                disabled={processing || cart.length === 0}
                                type="button"
                                onClick={(e) => handleSubmit(e, 'complete')}
                                className='col-span-3 text-lg'
                                size="lg"
                            >
                                {sale && sale.status !== 'held' ? 'Update Sale' : 'Complete Sale'}
                            </Button>
                        </div>
                    </form>
                </div>
            </div >

            {/* --- FINAL, SIMPLIFIED GLASS MODAL --- */}
            < Dialog open={glassModal.open} onOpenChange={() => setGlassModal(p => ({ ...p, open: !p.open }))
            }>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add Glass to Cart</DialogTitle>
                        <DialogDescription>
                            {glassModal.inventory
                                ? `Sheet #${glassModal.inventory.id}: ${glassModal.inventory.glass_stock_type.name}`
                                : `Auto-Select from: ${glassModal.group?.name}`
                            }
                        </DialogDescription>
                    </DialogHeader>
                    <div className='space-y-4'>
                        {/* Stock Details */}
                        <div className='p-2 border rounded-md bg-muted'>
                            {glassModal.inventory ? (
                                <>
                                    <p className='text-xs'>
                                        Initial Size: {glassModal.inventory.initial_width_in}" x {glassModal.inventory.initial_height_in}"
                                    </p>
                                    <p className='text-sm font-bold'>
                                        Current Available Area: {glassModal.inventory.current_sq_ft.toFixed(2)} sq.ft
                                    </p>
                                </>
                            ) : (
                                <p className='text-sm'>
                                    System will automatically select the best fit from {glassModal.group?.items.length} sheets.
                                    <br />
                                    <strong>Available: {glassModal.group?.total_sq_ft.toFixed(2)} sq.ft</strong>
                                </p>
                            )}
                        </div>

                        {/* --- ALWAYS SHOW DIMENSION/QTY INPUTS --- */}
                        <div className='grid grid-cols-3 gap-4'>
                            <div className='gap-1.5'>
                                <Label>Width (in)</Label>
                                <Input value={glassModal.width} onChange={e => setGlassModal(p => ({ ...p, width: e.target.value }))} />
                            </div>
                            <div className='gap-1.5'>
                                <Label>Height (in)</Label>
                                <Input value={glassModal.height} onChange={e => setGlassModal(p => ({ ...p, height: e.target.value }))} />
                            </div>
                            <div className='gap-1.5'>
                                <Label>Quantity (pcs)</Label>
                                <Input value={glassModal.quantity} onChange={e => setGlassModal(p => ({ ...p, quantity: e.target.value }))} />
                            </div>
                        </div>
                        {/* --- END INPUTS --- */}

                        <div className='gap-1.5'>
                            <Label>Sale Price per sq.ft</Label>
                            <Input value={glassModal.price_per_sq_ft} onChange={e => setGlassModal(p => ({ ...p, price_per_sq_ft: e.target.value }))} />
                        </div>

                        {/* Calculated Totals */}
                        <div className='p-2 border rounded-md bg-muted'>
                            <div className='flex justify-between text-sm'>
                                <span className='font-bold'>Total Area to Sell:</span>
                                <span>{modalCalcs.total_area.toFixed(2)} sq.ft</span>
                            </div>
                            <div className='flex justify-between text-sm'>
                                <span className='font-bold'>Calculated Total Price:</span>
                                <span>${modalCalcs.total_cost.toFixed(2)}</span>
                            </div>
                        </div>

                    </div>
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setGlassModal({ open: false, width: '', height: '', quantity: '1', price_per_sq_ft: '20.00' })}>Cancel</Button>
                        <Button onClick={handleConfirmGlassAdd}>Add to Cart</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog >
            {/* --- END OF FINAL MODAL --- */}

            {/* Hidden Receipt Component - Visible to DOM for printing but hidden from view */}
            <div style={{ position: 'absolute', top: '-10000px', left: '-10000px' }}>
                <Receipt ref={componentRef} sale={receiptData} />
            </div>
        </AppLayout >
    );
}