
import React, { useState, useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../components/ui/dialog';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Customer } from '../../types';
import { Search, Plus, User as UserIcon, Check } from 'lucide-react';
import axios from 'axios';
import { Badge } from '../../components/ui/badge';

interface CustomerSelectionDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    customers: Customer[];
    onSelect: (customer: Customer) => void;
}

export default function CustomerSelectionDialog({ open, onOpenChange, customers, onSelect }: CustomerSelectionDialogProps) {
    const [mode, setMode] = useState<'select' | 'create'>('select');
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(false);

    // Create Form State
    const [newData, setNewData] = useState({
        name: '',
        phone: '',
        email: '',
        address: '',
    });

    const filteredCustomers = useMemo(() => {
        if (!searchTerm) return customers;
        const lower = searchTerm.toLowerCase();
        return customers.filter(c =>
            c.name.toLowerCase().includes(lower) ||
            (c.phone && c.phone.includes(lower))
        );
    }, [searchTerm, customers]);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await axios.post('/customers', {
                ...newData,
                status: 'active'
            }, {
                headers: {
                    'Accept': 'application/json'
                }
            });

            // Assuming 201 Created and returns customer object
            const newCustomer = response.data;
            onSelect(newCustomer);
            onOpenChange(false);

            // Reset
            setNewData({ name: '', phone: '', email: '', address: '' });
            setMode('select');
        } catch (error) {
            console.error("Failed to create customer", error);
            alert("Failed to create customer. Please check input.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>{mode === 'select' ? 'Select Customer' : 'Add New Customer'}</DialogTitle>
                </DialogHeader>

                {mode === 'select' ? (
                    <div className="space-y-4">
                        <div className="relative">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search by name or phone..."
                                className="pl-8"
                                autoFocus
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>

                        <div className="max-h-[300px] overflow-y-auto space-y-2 border rounded-md p-2 bg-slate-50 dark:bg-slate-950">
                            {filteredCustomers.length === 0 ? (
                                <p className="text-center text-sm text-muted-foreground py-4">No customers found.</p>
                            ) : (
                                filteredCustomers.map(customer => (
                                    <div
                                        key={customer.id}
                                        className="flex items-center justify-between p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-md cursor-pointer transition-colors"
                                        onClick={() => {
                                            onSelect(customer);
                                            onOpenChange(false);
                                        }}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                                                <UserIcon className="h-4 w-4" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-sm">{customer.name}</p>
                                                {customer.phone && <p className="text-xs text-muted-foreground">{customer.phone}</p>}
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        <Button className="w-full" variant="outline" onClick={() => setMode('create')}>
                            <Plus className="mr-2 h-4 w-4" /> Create New Customer
                        </Button>
                    </div>
                ) : (
                    <form onSubmit={handleCreate} className="space-y-4">
                        <div className="space-y-2">
                            <Label>Name</Label>
                            <Input
                                required
                                value={newData.name}
                                onChange={e => setNewData({ ...newData, name: e.target.value })}
                                placeholder="Customer Name"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Phone</Label>
                            <Input
                                value={newData.phone}
                                onChange={e => setNewData({ ...newData, phone: e.target.value })}
                                placeholder="Mobile Number"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Email</Label>
                            <Input
                                type="email"
                                value={newData.email}
                                onChange={e => setNewData({ ...newData, email: e.target.value })}
                                placeholder="Email Address"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Address</Label>
                            <Input
                                value={newData.address}
                                onChange={e => setNewData({ ...newData, address: e.target.value })}
                                placeholder="Address"
                            />
                        </div>

                        <div className="flex gap-2 pt-2">
                            <Button type="button" variant="ghost" className="flex-1" onClick={() => setMode('select')}>
                                Back
                            </Button>
                            <Button type="submit" className="flex-1" disabled={loading}>
                                {loading ? 'Creating...' : 'Create Customer'}
                            </Button>
                        </div>
                    </form>
                )}
            </DialogContent>
        </Dialog>
    );
}
