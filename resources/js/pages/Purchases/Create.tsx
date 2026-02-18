// import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
// import { Button } from '@/components/ui/button';
// import { Input } from '@/components/ui/input';
// import { Label } from '@/components/ui/label';
// import { Textarea } from '@/components/ui/textarea';
// import AppLayout from '@/layouts/app-layout';
// import { type BreadcrumbItem } from '@/types';
// import { Head, useForm, usePage } from '@inertiajs/react';
// import { CircleAlert, Plus, Trash } from 'lucide-react';
// import {
//     Select,
//     SelectContent,
//     SelectItem,
//     SelectTrigger,
//     SelectValue,
// } from "@/components/ui/select"
// import React, { useState, useEffect } from 'react';
// import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

// const breadcrumbs: BreadcrumbItem[] = [
//     { title: 'Purchases', href: '/purchases' },
//     { title: 'Create', href: '/purchases/create' },
// ];

// // Interfaces for page props
// interface Supplier { id: number; name: string; }
// interface GlassStockType { id: number; name: string; cost_per_sq_ft: number; }
// interface PageProps {
//     suppliers: Supplier[];
//     glassStockTypes: GlassStockType[];
//     errors: Record<string, string>; // For server-side validation errors
// }

// // Interface for a single item in our purchase "cart"
// interface PurchaseItem {
//     glass_stock_type_id: string;
//     glass_stock_type_name: string;
//     quantity: number;
//     sheet_sq_ft: number;
//     cost_per_sq_ft: number;
//     total_cost: number;
//     location: string;
// }

// // Interface for the item we are *about to add*
// interface NewItemState {
//     glass_stock_type_id: string;
//     quantity: string;
//     sheet_sq_ft: string;
//     cost_per_sq_ft: string;
//     location: string;
// }

// export default function Create() {
//     const { suppliers, glassStockTypes, errors: pageErrors } = usePage().props as PageProps;

//     // This is our "cart" of items to be purchased
//     const [items, setItems] = useState<PurchaseItem[]>([]);

//     // This is the state for the "Add Item" form
//     const [newItem, setNewItem] = useState<NewItemState>({
//         glass_stock_type_id: '',
//         quantity: '1',
//         sheet_sq_ft: '',
//         cost_per_sq_ft: '',
//         location: 'Rack A1',
//     });

//     // This is the main form that gets submitted
//     const { data, setData, post, processing, errors } = useForm({
//         supplier_id: '',
//         purchase_date: new Date().toISOString().split('T')[0], // Today's date
//         invoice_number: '',
//         notes: '',
//         total_amount: 0.00,
//         paid_amount: 0.00,
//         items: [] as PurchaseItem[], // We will sync [items] state here
//     });

//     // When [items] cart changes, update the main form's total_amount and items
//     useEffect(() => {
//         const total = items.reduce((acc, item) => acc + item.total_cost, 0);
//         setData(prevData => ({
//             ...prevData,
//             total_amount: total,
//             items: items, // Sync the state with the form
//         }));
//     }, [items]);

//     // Handle selection of a glass type
//     const handleGlassTypeSelect = (id: string) => {
//         const selectedType = glassStockTypes.find(t => t.id === Number(id));
//         setNewItem(prev => ({
//             ...prev,
//             glass_stock_type_id: id,
//             // Auto-fill the cost from the SKU, user can override
//             cost_per_sq_ft: String(selectedType?.cost_per_sq_ft || 0),
//         }));
//     };

//     // Add the item from the sub-form to the "cart"
//     const handleAddItem = () => {
//         const selectedType = glassStockTypes.find(t => t.id === Number(newItem.glass_stock_type_id));
//         if (!selectedType || !newItem.quantity || !newItem.sheet_sq_ft || !newItem.cost_per_sq_ft) {
//             alert("Please fill in all item details.");
//             return;
//         }

//         const qty = parseInt(newItem.quantity);
//         const sqft = parseFloat(newItem.sheet_sq_ft);
//         const cost = parseFloat(newItem.cost_per_sq_ft);

//         setItems(prevItems => [
//             ...prevItems,
//             {
//                 glass_stock_type_id: newItem.glass_stock_type_id,
//                 glass_stock_type_name: selectedType.name,
//                 quantity: qty,
//                 sheet_sq_ft: sqft,
//                 cost_per_sq_ft: cost,
//                 total_cost: qty * sqft * cost, // This is the magic calculation
//                 location: newItem.location,
//             }
//         ]);

//         // Reset the "Add Item" form
//         setNewItem({
//             glass_stock_type_id: '',
//             quantity: '1',
//             sheet_sq_ft: '',
//             cost_per_sq_ft: '',
//             location: 'Rack A1',
//         });
//     };

//     // Remove an item from the "cart"
//     const handleRemoveItem = (index: number) => {
//         setItems(prevItems => prevItems.filter((_, i) => i !== index));
//     };

//     // Submit the *entire* purchase
//     const handleSubmit = (e: React.FormEvent) => {
//         e.preventDefault();
//         if (items.length === 0) {
//             alert("Please add at least one item to the purchase.");
//             return;
//         }
//         // Set final total and paid amount
//         const total = items.reduce((acc, item) => acc + item.total_cost, 0);
//         setData(prevData => ({
//             ...prevData, 
//             total_amount: total, 
//             paid_amount: prevData.paid_amount > total ? total : prevData.paid_amount // Cap payment at total
//         }));

//         post(route('purchases.store'));
//     };

//     return (
//         <AppLayout breadcrumbs={breadcrumbs}>
//             <Head title="Create Purchase" />

//             {/* Error Alert */}
//             {(Object.keys(errors).length > 0 || Object.keys(pageErrors).length > 0) && (
//                 <Alert className='m-4'>
//                     <CircleAlert className="h-4 w-4" />
//                     <AlertTitle>Errors!</AlertTitle>
//                     <AlertDescription>
//                         <ul>
//                             {Object.values(errors).map((message, i) => <li key={i}>{message}</li>)}
//                             {Object.values(pageErrors).map((message, i) => <li key={i}>{message}</li>)}
//                         </ul>
//                     </AlertDescription>
//                 </Alert>
//             )}

//             {/* --- ADD ITEM SUB-FORM --- */}
//             <div className='m-4 p-4 border rounded-lg shadow-md'>
//                 <h3 className='text-lg font-semibold mb-4'>Add Items to Purchase</h3>
//                 <div className='grid grid-cols-1 md:grid-cols-6 gap-4'>
//                     {/* Glass Stock Type Dropdown */}
//                     <div className='col-span-2 gap-1.5'>
//                         <Label>Glass Stock Type</Label>
//                         <Select onValueChange={handleGlassTypeSelect} value={newItem.glass_stock_type_id}>
//                             <SelectTrigger><SelectValue placeholder="Select a glass type" /></SelectTrigger>
//                             <SelectContent>
//                                 {glassStockTypes.map(type => (
//                                     <SelectItem key={type.id} value={String(type.id)}>
//                                         {type.name}
//                                     </SelectItem>
//                                 ))}
//                             </SelectContent>
//                         </Select>
//                     </div>
//                     {/* Quantity */}
//                     <div className='gap-1.5'>
//                         <Label>Quantity (Sheets)</Label>
//                         <Input type="number" min="1" value={newItem.quantity} onChange={(e) => setNewItem(p => ({...p, quantity: e.target.value}))} />
//                     </div>
//                     {/* Sheet Size */}
//                     <div className='gap-1.5'>
//                         <Label>Sheet Size (sq.ft)</Label>
//                         <Input type="number" step="0.01" placeholder="e.g., 96" value={newItem.sheet_sq_ft} onChange={(e) => setNewItem(p => ({...p, sheet_sq_ft: e.target.value}))} />
//                     </div>
//                     {/* Cost */}
//                     <div className='gap-1.5'>
//                         <Label>Cost per sq.ft</Label>
//                         <Input type="number" step="0.01" value={newItem.cost_per_sq_ft} onChange={(e) => setNewItem(p => ({...p, cost_per_sq_ft: e.target.value}))} />
//                     </div>
//                     {/* Location */}
//                     <div className='gap-1.5'>
//                         <Label>Location</Label>
//                         <Input value={newItem.location} onChange={(e) => setNewItem(p => ({...p, location: e.target.value}))} />
//                     </div>
//                 </div>
//                 <Button onClick={handleAddItem} className='mt-4'><Plus className='h-4 w-4 mr-2' />Add Item to Purchase</Button>
//             </div>

//             {/* --- MAIN PURCHASE FORM --- */}
//             <form onSubmit={handleSubmit} className='m-4 p-4 border rounded-lg shadow-md'>
//                 <h3 className='text-lg font-semibold mb-4'>Purchase Details</h3>

//                 {/* --- PURCHASE ITEMS TABLE (The "Cart") --- */}
//                 {items.length > 0 && (
//                     <div className='mb-4'>
//                         <Table>
//                             <TableHeader>
//                                 <TableRow>
//                                     <TableHead>Item</TableHead>
//                                     <TableHead>Qty</TableHead>
//                                     <TableHead>Sheet Size</TableHead>
//                                     <TableHead>Cost/sq.ft</TableHead>
//                                     <TableHead>Total Cost</TableHead>
//                                     <TableHead>Action</TableHead>
//                                 </TableRow>
//                             </TableHeader>
//                             <TableBody>
//                                 {items.map((item, index) => (
//                                     <TableRow key={index}>
//                                         <TableCell>{item.glass_stock_type_name}</TableCell>
//                                         <TableCell>{item.quantity}</TableCell>
//                                         <TableCell>{item.sheet_sq_ft.toFixed(2)} sq.ft</TableCell>
//                                         <TableCell>${item.cost_per_sq_ft.toFixed(2)}</TableCell>
//                                         <TableCell>${item.total_cost.toFixed(2)}</TableCell>
//                                         <TableCell>
//                                             <Button type="button" variant="destructive" size="icon" onClick={() => handleRemoveItem(index)}>
//                                                 <Trash className='h-4 w-4' />
//                                             </Button>
//                                         </TableCell>
//                                     </TableRow>
//                                 ))}
//                             </TableBody>
//                         </Table>
//                     </div>
//                 )}

//                 <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
//                     {/* Supplier */}
//                     <div className='gap-1.5'>
//                         <Label>Supplier</Label>
//                         <Select onValueChange={(value) => setData('supplier_id', value)} value={data.supplier_id}>
//                             <SelectTrigger><SelectValue placeholder="Select a supplier" /></SelectTrigger>
//                             <SelectContent>
//                                 {suppliers.map(s => <SelectItem key={s.id} value={String(s.id)}>{s.name}</SelectItem>)}
//                             </SelectContent>
//                         </Select>
//                     </div>
//                     {/* Purchase Date */}
//                     <div className='gap-1.5'>
//                         <Label>Purchase Date</Label>
//                         <Input type="date" value={data.purchase_date} onChange={(e) => setData('purchase_date', e.target.value)} />
//                     </div>
//                     {/* Invoice # */}
//                     <div className='gap-1.5'>
//                         <Label>Invoice #</Label>
//                         <Input value={data.invoice_number} onChange={(e) => setData('invoice_number', e.target.value)} />
//                     </div>
//                     {/* Total */}
//                     <div className='gap-1.5'>
//                         <Label>Total Amount</Label>
//                         <Input type="number" value={data.total_amount.toFixed(2)} readOnly className='bg-gray-100' />
//                     </div>
//                     {/* Paid Amount */}
//                     <div className='gap-1.5'>
//                         <Label>Paid Amount</Label>
//                         <Input type="number" step="0.01" value={data.paid_amount} onChange={(e) => setData('paid_amount', parseFloat(e.target.value))} />
//                     </div>
//                     {/* Due Amount */}
//                     <div className='gap-1.5'>
//                         <Label>Due Amount</Label>
//                         <Input type="number" value={(data.total_amount - data.paid_amount).toFixed(2)} readOnly className='bg-gray-100' />
//                     </div>
//                     {/* Notes */}
//                     <div className='col-span-3 gap-1.5'>
//                         <Label>Notes</Label>
//                         <Textarea placeholder="Optional notes" value={data.notes} onChange={(e) => setData('notes', e.target.value)} />
//                     </div>
//                 </div>
//                 <Button disabled={processing || items.length === 0} type="submit" className='mt-4'>Create Purchase</Button>
//             </form>
//         </AppLayout>
//     );
// }






























// import { Alert, AlertDescription, AlertTitle } from '../../components/ui/alert';
// import { Button } from '../../components/ui/button';
// import { Input } from '../../components/ui/input';
// import { Label } from '../../components/ui/label';
// import { Textarea } from '../../components/ui/textarea';
// import AppLayout from '../../layouts/app-layout';
// import { type BreadcrumbItem } from '../../types';
// import { Head, useForm, usePage } from '@inertiajs/react';
// import { CircleAlert, Plus, Trash, ArrowRight } from 'lucide-react';
// import {
//     Select,
//     SelectContent,
//     SelectItem,
//     SelectTrigger,
//     SelectValue,
// } from "../../components/ui/select"
// import React, { useState, useEffect, useMemo } from 'react';
// import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';

// const breadcrumbs: BreadcrumbItem[] = [
//     { title: 'Purchases', href: '/purchases' },
//     { title: 'Create', href: '/purchases/create' },
// ];

// // ... (PageProps and Supplier/GlassStockType interfaces are unchanged) ...
// interface Supplier { id: number; name: string; }
// interface GlassStockType { id: number; name: string; cost_per_sq_ft: number; }
// interface PageProps {
//     suppliers: Supplier[];
//     glassStockTypes: GlassStockType[];
//     errors: Record<string, string>;
// }

// // --- UPDATED INTERFACES ---
// interface PurchaseItem {
//     glass_stock_type_id: string;
//     glass_stock_type_name: string;
//     quantity: number;
//     sheet_width_in: number;
//     sheet_height_in: number;
//     sheet_sq_ft: number; // Calculated
//     cost_per_sq_ft: number;
//     total_cost: number; // Calculated
//     location: string;
// }

// interface NewItemState {
//     glass_stock_type_id: string;
//     quantity: string;
//     sheet_width_in: string;
//     sheet_height_in: string;
//     cost_per_sq_ft: string;
//     location: string;
// }
// // --- END OF UPDATED INTERFACES ---

// export default function Create() {
//     const { suppliers, glassStockTypes, errors: pageErrors } = usePage().props as PageProps;

//     const [items, setItems] = useState<PurchaseItem[]>([]);

//     // --- UPDATED NEW ITEM STATE ---
//     const [newItem, setNewItem] = useState<NewItemState>({
//         glass_stock_type_id: '',
//         quantity: '1',
//         sheet_width_in: '',
//         sheet_height_in: '',
//         cost_per_sq_ft: '',
//         location: 'Rack A1',
//     });
//     // --- END OF UPDATED STATE ---

//     const { data, setData, post, processing, errors } = useForm({
//         // ... (main form data is unchanged) ...
//         supplier_id: '',
//         purchase_date: new Date().toISOString().split('T')[0],
//         invoice_number: '',
//         notes: '',
//         total_amount: 0.00,
//         paid_amount: 0.00,
//         items: [] as PurchaseItem[],
//     });

//     // When [items] cart changes, update the main form's total_amount and items
//     useEffect(() => {
//         const total = items.reduce((acc, item) => acc + item.total_cost, 0);
//         setData(prevData => ({
//             ...prevData,
//             total_amount: total,
//             paid_amount: total, // Default paid amount to total
//             items: items,
//         }));
//     }, [items]);

//     // Handle selection of a glass type
//     const handleGlassTypeSelect = (id: string) => {
//         const selectedType = glassStockTypes.find(t => t.id === Number(id));
//         setNewItem(prev => ({
//             ...prev,
//             glass_stock_type_id: id,
//             cost_per_sq_ft: String(selectedType?.cost_per_sq_ft || 0),
//         }));
//     };

//     // --- NEW: Memoized calculation for the UI ---
//     const calculatedSqFt = useMemo(() => {
//         const width = parseFloat(newItem.sheet_width_in) || 0;
//         const height = parseFloat(newItem.sheet_height_in) || 0;
//         if (width > 0 && height > 0) {
//             return (width * height) / 144; // (in * in) / 144 = sq.ft
//         }
//         return 0;
//     }, [newItem.sheet_width_in, newItem.sheet_height_in]);
//     // --- END OF NEW CALCULATION ---

//     // Add the item from the sub-form to the "cart"
//     const handleAddItem = () => {
//         const selectedType = glassStockTypes.find(t => t.id === Number(newItem.glass_stock_type_id));

//         // --- UPDATED VALIDATION ---
//         if (!selectedType || !newItem.quantity || !newItem.cost_per_sq_ft || calculatedSqFt <= 0) {
//             alert("Please fill in all item details (Type, Qty, Width, Height, Cost).");
//             return;
//         }

//         const qty = parseInt(newItem.quantity);
//         const cost = parseFloat(newItem.cost_per_sq_ft);
//         const width = parseFloat(newItem.sheet_width_in);
//         const height = parseFloat(newItem.sheet_height_in);

//         setItems(prevItems => [
//             ...prevItems,
//             {
//                 glass_stock_type_id: newItem.glass_stock_type_id,
//                 glass_stock_type_name: `${selectedType.name} (${width}" x ${height}")`,
//                 quantity: qty,
//                 sheet_width_in: width,
//                 sheet_height_in: height,
//                 sheet_sq_ft: calculatedSqFt, // Use calculated value
//                 cost_per_sq_ft: cost,
//                 total_cost: qty * calculatedSqFt * cost, // Use calculated value
//                 location: newItem.location,
//             }
//         ]);
//         // --- END OF UPDATED ADD ---

//         // Reset the "Add Item" form
//         setNewItem({
//             glass_stock_type_id: '',
//             quantity: '1',
//             sheet_width_in: '',
//             sheet_height_in: '',
//             cost_per_sq_ft: '',
//             location: 'Rack A1',
//         });
//     };

//     const handleRemoveItem = (index: number) => {
//         setItems(prevItems => prevItems.filter((_, i) => i !== index));
//     };

//     const handleSubmit = (e: React.FormEvent) => {
//         e.preventDefault();
//         if (items.length === 0) {
//             alert("Please add at least one item to the purchase.");
//             return;
//         }
//         // Totals are already set by the useEffect, so just post
//         post(route('purchases.store'));
//     };

//     return (
//         <AppLayout breadcrumbs={breadcrumbs}>
//             <Head title="Create Purchase" />

//             {/* ... (Error Alert is unchanged) ... */}
//             {(Object.keys(errors).length > 0 || Object.keys(pageErrors).length > 0) && (
//                 <Alert className='m-4' variant="destructive">
//                     <CircleAlert className="h-4 w-4" />
//                     <AlertTitle>Errors!</AlertTitle>
//                     <AlertDescription>
//                         <ul>
//                             {Object.values(errors).map((message, i) => <li key={i}>{message}</li>)}
//                             {Object.values(pageErrors).map((message, i) => <li key={i}>{message}</li>)}
//                         </ul>
//                     </AlertDescription>
//                 </Alert>
//             )}

//             {/* --- UPDATED ADD ITEM SUB-FORM --- */}
//             <div className='m-4 p-4 border rounded-lg shadow-md'>
//                 <h3 className='text-lg font-semibold mb-4'>Add Items to Purchase</h3>
//                 <div className='grid grid-cols-1 md:grid-cols-6 gap-4 items-end'>
//                     {/* Glass Stock Type Dropdown */}
//                     <div className='col-span-6 md:col-span-2 gap-1.5'>
//                         <Label>Glass Stock Type</Label>
//                         <Select onValueChange={handleGlassTypeSelect} value={newItem.glass_stock_type_id}>
//                             <SelectTrigger><SelectValue placeholder="Select a glass type" /></SelectTrigger>
//                             <SelectContent>
//                                 {glassStockTypes.map(type => (
//                                     <SelectItem key={type.id} value={String(type.id)}>
//                                         {type.name}
//                                     </SelectItem>
//                                 ))}
//                             </SelectContent>
//                         </Select>
//                     </div>
//                     {/* Quantity */}
//                     <div className='col-span-2 md:col-span-1 gap-1.5'>
//                         <Label>Quantity (Sheets)</Label>
//                         <Input type="number" min="1" value={newItem.quantity} onChange={(e) => setNewItem(p => ({...p, quantity: e.target.value}))} />
//                     </div>
//                     {/* Width (in) */}
//                     <div className='col-span-2 md:col-span-1 gap-1.5'>
//                         <Label>Width (in)</Label>
//                         <Input type="number" step="0.01" placeholder="e.g., 60" value={newItem.sheet_width_in} onChange={(e) => setNewItem(p => ({...p, sheet_width_in: e.target.value}))} />
//                     </div>
//                     {/* Height (in) */}
//                     <div className='col-span-2 md:col-span-1 gap-1.5'>
//                         <Label>Height (in)</Label>
//                         <Input type="number" step="0.01" placeholder="e.g., 42" value={newItem.sheet_height_in} onChange={(e) => setNewItem(p => ({...p, sheet_height_in: e.target.value}))} />
//                     </div>
//                     {/* Calculated Sq.Ft */}
//                     <div className='col-span-2 md:col-span-1 gap-1.5'>
//                         <Label>Calculated Area</Label>
//                         <Input value={`${calculatedSqFt.toFixed(2)} sq.ft`} readOnly disabled className='bg-gray-100' />
//                     </div>
//                 </div>
//                 <div className='grid grid-cols-1 md:grid-cols-6 gap-4 items-end mt-4'>
//                     {/* Cost */}
//                     <div className='col-span-2 md:col-span-1 gap-1.5'>
//                         <Label>Cost per sq.ft</Label>
//                         <Input type="number" step="0.01" value={newItem.cost_per_sq_ft} onChange={(e) => setNewItem(p => ({...p, cost_per_sq_ft: e.target.value}))} />
//                     </div>
//                     {/* Location */}
//                     <div className='col-span-2 md:col-span-1 gap-1.5'>
//                         <Label>Location</Label>
//                         <Input value={newItem.location} onChange={(e) => setNewItem(p => ({...p, location: e.target.value}))} />
//                     </div>
//                     {/* Total Cost Preview */}
//                     <div className='col-span-2 md:col-span-2 gap-1.5'>
//                         <Label>Calculated Total Cost</Label>
//                         <Input 
//                             value={`$${(calculatedSqFt * (parseFloat(newItem.cost_per_sq_ft) || 0) * (parseInt(newItem.quantity) || 0)).toFixed(2)}`} 
//                             readOnly 
//                             disabled 
//                             className='bg-gray-100' 
//                         />
//                     </div>
//                     <div className='col-span-2 md:col-span-2 flex items-end'>
//                         <Button onClick={handleAddItem} className='w-full'><Plus className='h-4 w-4 mr-2' />Add Item</Button>
//                     </div>
//                 </div>
//             </div>
//             {/* --- END OF UPDATED SUB-FORM --- */}


//             {/* --- MAIN PURCHASE FORM --- */}
//             <form onSubmit={handleSubmit} className='m-4 p-4 border rounded-lg shadow-md'>
//                 <h3 className='text-lg font-semibold mb-4'>Purchase Details</h3>

//                 {/* --- UPDATED PURCHASE ITEMS TABLE --- */}
//                 {items.length > 0 && (
//                     <div className='mb-4'>
//                         <Table>
//                             <TableHeader>
//                                 <TableRow>
//                                     <TableHead>Item</TableHead>
//                                     <TableHead>Qty</TableHead>
//                                     <TableHead>Dimensions</TableHead>
//                                     <TableHead>Total Area</TableHead>
//                                     <TableHead>Cost/sq.ft</TableHead>
//                                     <TableHead>Total Cost</TableHead>
//                                     <TableHead>Action</TableHead>
//                                 </TableRow>
//                             </TableHeader>
//                             <TableBody>
//                                 {items.map((item, index) => (
//                                     <TableRow key={index}>
//                                         <TableCell>{item.glass_stock_type_name}</TableCell>
//                                         <TableCell>{item.quantity}</TableCell>
//                                         <TableCell>{item.sheet_width_in}" x {item.sheet_height_in}"</TableCell>
//                                         <TableCell>{(item.sheet_sq_ft * item.quantity).toFixed(2)} sq.ft</TableCell>
//                                         <TableCell>${item.cost_per_sq_ft.toFixed(2)}</TableCell>
//                                         <TableCell>${item.total_cost.toFixed(2)}</TableCell>
//                                         <TableCell>
//                                             <Button type="button" variant="destructive" size="icon" onClick={() => handleRemoveItem(index)}>
//                                                 <Trash className='h-4 w-4' />
//                                             </Button>
//                                         </TableCell>
//                                     </TableRow>
//                                 ))}
//                             </TableBody>
//                         </Table>
//                     </div>
//                 )}
//                 {/* --- END OF UPDATED TABLE --- */}

//                 <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
//                     {/* ... (Supplier, Date, Invoice # are unchanged) ... */}
//                     <div className='gap-1.5'>
//                         <Label>Supplier</Label>
//                         <Select onValueChange={(value) => setData('supplier_id', value)} value={data.supplier_id}>
//                             <SelectTrigger><SelectValue placeholder="Select a supplier" /></SelectTrigger>
//                             <SelectContent>
//                                 {suppliers.map(s => <SelectItem key={s.id} value={String(s.id)}>{s.name}</SelectItem>)}
//                             </SelectContent>
//                         </Select>
//                     </div>
//                     <div className='gap-1.5'>
//                         <Label>Purchase Date</Label>
//                         <Input type="date" value={data.purchase_date} onChange={(e) => setData('purchase_date', e.target.value)} />
//                     </div>
//                     <div className='gap-1.5'>
//                         <Label>Invoice #</Label>
//                         <Input value={data.invoice_number} onChange={(e) => setData('invoice_number', e.target.value)} />
//                     </div>
//                     {/* Total */}
//                     <div className='gap-1.5'>
//                         <Label>Total Amount</Label>
//                         <Input type="number" value={data.total_amount.toFixed(2)} readOnly className='bg-gray-100' />
//                     </div>
//                     {/* Paid Amount */}
//                     <div className='gap-1.5'>
//                         <Label>Paid Amount</Label>
//                         <Input type="number" step="0.01" value={data.paid_amount} onChange={(e) => setData('paid_amount', parseFloat(e.target.value))} />
//                     </div>
//                     {/* Due Amount */}
//                     <div className='gap-1.5'>
//                         <Label>Due Amount</Label>
//                         <Input type="number" value={(data.total_amount - data.paid_amount).toFixed(2)} readOnly className='bg-gray-100' />
//                     </div>
//                     {/* Notes */}
//                     <div className='col-span-3 gap-1.5'>
//                         <Label>Notes</Label>
//                         <Textarea placeholder="Optional notes" value={data.notes} onChange={(e) => setData('notes', e.target.value)} />
//                     </div>
//                 </div>
//                 <Button disabled={processing || items.length === 0} type="submit" className='mt-4'>Create Purchase</Button>
//             </form>
//         </AppLayout>
//     );
// }









import { Alert, AlertDescription, AlertTitle } from '../../components/ui/alert';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import AppLayout from '../../layouts/app-layout';
import { type BreadcrumbItem } from '../../types';
import { Head, useForm, usePage } from '@inertiajs/react';
import { CircleAlert, Plus, Trash, ArrowRight } from 'lucide-react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "../../components/ui/select"
import React, { useState, useEffect, useMemo } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Purchases', href: '/purchases' },
    { title: 'Create', href: '/purchases/create' },
];

// --- INTERFACES ---
interface Supplier { id: number; name: string; }
interface GlassStockType { id: number; name: string; cost_per_sq_ft: number; }
interface PageProps {
    suppliers: Supplier[];
    glassStockTypes: GlassStockType[];
    errors: Record<string, string>;
}

interface PurchaseItem {
    glass_stock_type_id: string;
    glass_stock_type_name: string;
    quantity: number;
    sheet_width_in: number;
    sheet_height_in: number;
    sheet_sq_ft: number; // Calculated
    cost_per_sq_ft: number;
    total_cost: number; // Calculated
    location: string;
}

interface NewItemState {
    glass_stock_type_id: string;
    quantity: string;
    sheet_width_in: string;
    sheet_height_in: string;
    cost_per_sq_ft: string;
    location: string;
}

export default function Create() {
    const { suppliers, glassStockTypes, errors: pageErrors } = usePage().props as PageProps;

    const [items, setItems] = useState<PurchaseItem[]>([]);

    const [newItem, setNewItem] = useState<NewItemState>({
        glass_stock_type_id: '',
        quantity: '1',
        sheet_width_in: '',
        sheet_height_in: '',
        cost_per_sq_ft: '',
        location: 'Rack A1',
    });

    const { data, setData, post, processing, errors } = useForm({
        supplier_id: '',
        purchase_date: new Date().toISOString().split('T')[0],
        invoice_number: '',
        notes: '',
        total_amount: 0.00,
        paid_amount: 0.00,
        payment_due_date: '',
        invoice_file: null as File | null,
        items: [] as PurchaseItem[],
    });

    // When [items] cart changes, update the main form's total_amount and items
    useEffect(() => {
        const total = items.reduce((acc, item) => acc + item.total_cost, 0);
        setData(prevData => ({
            ...prevData,
            total_amount: total,
            paid_amount: total, // Default paid amount to total
            items: items,
        }));
    }, [items]);

    // Handle selection of a glass type
    const handleGlassTypeSelect = (id: string) => {
        const selectedType = glassStockTypes.find(t => t.id === Number(id));
        setNewItem(prev => ({
            ...prev,
            glass_stock_type_id: id,
            cost_per_sq_ft: String(selectedType?.cost_per_sq_ft || 0),
        }));
    };

    // Memoized calculation for the UI
    const calculatedSqFt = useMemo(() => {
        const width = parseFloat(newItem.sheet_width_in) || 0;
        const height = parseFloat(newItem.sheet_height_in) || 0;
        if (width > 0 && height > 0) {
            return (width * height) / 144; // (in * in) / 144 = sq.ft
        }
        return 0;
    }, [newItem.sheet_width_in, newItem.sheet_height_in]);

    // Add the item from the sub-form to the "cart"
    const handleAddItem = () => {
        const selectedType = glassStockTypes.find(t => t.id === Number(newItem.glass_stock_type_id));

        // Validation
        if (!selectedType || !newItem.quantity || !newItem.cost_per_sq_ft || calculatedSqFt <= 0) {
            alert("Please fill in all item details (Type, Qty, Width, Height, Cost).");
            return;
        }

        const qty = parseInt(newItem.quantity);
        const cost = parseFloat(newItem.cost_per_sq_ft);
        const width = parseFloat(newItem.sheet_width_in);
        const height = parseFloat(newItem.sheet_height_in);

        setItems(prevItems => [
            ...prevItems,
            {
                glass_stock_type_id: newItem.glass_stock_type_id,
                glass_stock_type_name: `${selectedType.name} (${width}" x ${height}")`,
                quantity: qty,
                sheet_width_in: width,
                sheet_height_in: height,
                sheet_sq_ft: calculatedSqFt, // Use calculated value
                cost_per_sq_ft: cost,
                total_cost: qty * calculatedSqFt * cost, // Use calculated value
                location: newItem.location,
            }
        ]);

        // Reset the "Add Item" form
        setNewItem({
            glass_stock_type_id: '',
            quantity: '1',
            sheet_width_in: '',
            sheet_height_in: '',
            cost_per_sq_ft: '',
            location: 'Rack A1',
        });
    };

    const handleRemoveItem = (index: number) => {
        setItems(prevItems => prevItems.filter((_, i) => i !== index));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (items.length === 0) {
            alert("Please add at least one item to the purchase.");
            return;
        }
        post(route('purchases.store'));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create Purchase" />

            {/* Error Alert */}
            {(Object.keys(errors).length > 0 || Object.keys(pageErrors).length > 0) && (
                <Alert className='m-4' variant="destructive">
                    <CircleAlert className="h-4 w-4" />
                    <AlertTitle>Errors!</AlertTitle>
                    <AlertDescription>
                        <ul>
                            {Object.values(errors).map((message, i) => <li key={i}>{message}</li>)}
                            {Object.values(pageErrors).map((message, i) => <li key={i}>{message}</li>)}
                        </ul>
                    </AlertDescription>
                </Alert>
            )}

            {/* --- ADD ITEM SUB-FORM --- */}
            <div className='m-4 p-4 border rounded-lg shadow-md'>
                <h3 className='text-lg font-semibold mb-4'>Add Items to Purchase</h3>
                <div className='grid grid-cols-1 md:grid-cols-6 gap-4 items-end'>
                    {/* Glass Stock Type Dropdown */}
                    <div className='col-span-6 md:col-span-2 gap-1.5'>
                        <Label>Glass Stock Type</Label>
                        <Select onValueChange={handleGlassTypeSelect} value={newItem.glass_stock_type_id}>
                            <SelectTrigger><SelectValue placeholder="Select a glass type" /></SelectTrigger>
                            <SelectContent>
                                {glassStockTypes.map(type => (
                                    <SelectItem key={type.id} value={String(type.id)}>
                                        {type.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    {/* Quantity */}
                    <div className='col-span-2 md:col-span-1 gap-1.5'>
                        <Label>Quantity (Sheets)</Label>
                        <Input type="number" min="1" value={newItem.quantity} onChange={(e) => setNewItem(p => ({ ...p, quantity: e.target.value }))} />
                    </div>
                    {/* Width (in) */}
                    <div className='col-span-2 md:col-span-1 gap-1.5'>
                        <Label>Width (in)</Label>
                        <Input type="number" step="0.01" placeholder="e.g., 60" value={newItem.sheet_width_in} onChange={(e) => setNewItem(p => ({ ...p, sheet_width_in: e.target.value }))} />
                    </div>
                    {/* Height (in) */}
                    <div className='col-span-2 md:col-span-1 gap-1.5'>
                        <Label>Height (in)</Label>
                        <Input type="number" step="0.01" placeholder="e.g., 42" value={newItem.sheet_height_in} onChange={(e) => setNewItem(p => ({ ...p, sheet_height_in: e.target.value }))} />
                    </div>
                    {/* Calculated Sq.Ft */}
                    <div className='col-span-2 md:col-span-1 gap-1.5'>
                        <Label>Calculated Area</Label>
                        <Input value={`${calculatedSqFt.toFixed(2)} sq.ft`} readOnly disabled className='bg-gray-100' />
                    </div>
                </div>
                <div className='grid grid-cols-1 md:grid-cols-6 gap-4 items-end mt-4'>
                    {/* Cost */}
                    <div className='col-span-2 md:col-span-1 gap-1.5'>
                        <Label>Cost per sq.ft</Label>
                        <Input type="number" step="0.01" value={newItem.cost_per_sq_ft} onChange={(e) => setNewItem(p => ({ ...p, cost_per_sq_ft: e.target.value }))} />
                    </div>
                    {/* Location */}
                    <div className='col-span-2 md:col-span-1 gap-1.5'>
                        <Label>Location</Label>
                        <Input value={newItem.location} onChange={(e) => setNewItem(p => ({ ...p, location: e.target.value }))} />
                    </div>
                    {/* Total Cost Preview */}
                    <div className='col-span-2 md:col-span-2 gap-1.5'>
                        <Label>Calculated Total Cost</Label>
                        <Input
                            value={`$${(calculatedSqFt * (parseFloat(newItem.cost_per_sq_ft) || 0) * (parseInt(newItem.quantity) || 0)).toFixed(2)}`}
                            readOnly
                            disabled
                            className='bg-gray-100'
                        />
                    </div>
                    <div className='col-span-2 md:col-span-2 flex items-end'>
                        <Button onClick={handleAddItem} className='w-full'><Plus className='h-4 w-4 mr-2' />Add Item</Button>
                    </div>
                </div>
            </div>

            {/* --- MAIN PURCHASE FORM --- */}
            <form onSubmit={handleSubmit} className='m-4 p-4 border rounded-lg shadow-md'>
                <h3 className='text-lg font-semibold mb-4'>Purchase Details</h3>

                {/* --- PURCHASE ITEMS TABLE (The "Cart") --- */}
                {items.length > 0 && (
                    <div className='mb-4'>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Item</TableHead>
                                    <TableHead>Qty</TableHead>
                                    <TableHead>Dimensions</TableHead>
                                    <TableHead>Total Area</TableHead>
                                    <TableHead>Cost/sq.ft</TableHead>
                                    <TableHead>Total Cost</TableHead>
                                    <TableHead>Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {items.map((item, index) => (
                                    <TableRow key={index}>
                                        <TableCell>{item.glass_stock_type_name}</TableCell>
                                        <TableCell>{item.quantity}</TableCell>
                                        <TableCell>{item.sheet_width_in}" x {item.sheet_height_in}"</TableCell>
                                        <TableCell>{(item.sheet_sq_ft * item.quantity).toFixed(2)} sq.ft</TableCell>
                                        <TableCell>${item.cost_per_sq_ft.toFixed(2)}</TableCell>
                                        <TableCell>${item.total_cost.toFixed(2)}</TableCell>
                                        <TableCell>
                                            <Button type="button" variant="destructive" size="icon" onClick={() => handleRemoveItem(index)}>
                                                <Trash className='h-4 w-4' />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                )}

                {/* --- Main Form Fields (Supplier, Date, etc.) --- */}
                <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                    <div className='gap-1.5'>
                        <Label>Supplier</Label>
                        <Select onValueChange={(value) => setData('supplier_id', value)} value={data.supplier_id}>
                            <SelectTrigger><SelectValue placeholder="Select a supplier" /></SelectTrigger>
                            <SelectContent>
                                {suppliers.map(s => <SelectItem key={s.id} value={String(s.id)}>{s.name}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className='gap-1.5'>
                        <Label>Purchase Date</Label>
                        <Input type="date" value={data.purchase_date} onChange={(e) => setData('purchase_date', e.target.value)} />
                    </div>
                    <div className='gap-1.5'>
                        <Label>Invoice #</Label>
                        <Input value={data.invoice_number} onChange={(e) => setData('invoice_number', e.target.value)} />
                    </div>
                    <div className='gap-1.5'>
                        <Label>Total Amount</Label>
                        <Input type="number" value={data.total_amount.toFixed(2)} readOnly className='bg-gray-100' />
                    </div>
                    <div className='gap-1.5'>
                        <Label>Paid Amount</Label>
                        <Input type="number" step="0.01" value={data.paid_amount} onChange={(e) => setData('paid_amount', parseFloat(e.target.value))} />
                    </div>
                    {/* Payment Due Date */}
                    {data.paid_amount < data.total_amount && (
                        <div className='gap-1.5'>
                            <Label className="flex items-center gap-2">
                                Payment Due Date <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                type="date"
                                value={data.payment_due_date}
                                onChange={(e) => setData('payment_due_date', e.target.value)}
                                required
                            />
                        </div>
                    )}
                    {/* Invoice Upload */}
                    <div className='gap-1.5'>
                        <Label>Upload Invoice</Label>
                        <Input
                            type="file"
                            onChange={(e) => setData('invoice_file', e.target.files ? e.target.files[0] : null)}
                            className="file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
                        />
                    </div>
                    <div className='gap-1.5'>
                        <Label>Due Amount</Label>
                        <Input type="number" value={(data.total_amount - data.paid_amount).toFixed(2)} readOnly className='bg-gray-100' />
                    </div>
                    <div className='col-span-3 gap-1.5'>
                        <Label>Notes</Label>
                        <Textarea placeholder="Optional notes" value={data.notes} onChange={(e) => setData('notes', e.target.value)} />
                    </div>
                </div>
                <Button disabled={processing || items.length === 0} type="submit" className='mt-4'>Create Purchase</Button>
            </form>
        </AppLayout>
    );
}