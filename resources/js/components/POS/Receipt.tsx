import React, { forwardRef } from 'react';

interface ReceiptProps {
    sale: any;
}

export const Receipt = forwardRef<HTMLDivElement, ReceiptProps>(({ sale }, ref) => {
    if (!sale) return null;

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleString();
    };

    return (
        <div ref={ref} className="bg-white text-black font-mono text-[10px] leading-tight" style={{ width: '100%', maxWidth: '72mm', margin: '0 auto', padding: '2mm' }}>
            <style type="text/css" media="print">
                {`
                   @page { size: auto; margin: 0; }
                   body { margin: 0; padding: 0; }
                `}
            </style>
            <div className="text-center mb-2">
                <h1 className="text-sm font-bold uppercase">Galle Picture Place</h1>
                <p>123 Main Street, Colombo</p>
                <p>Tel: 011-2345678</p>
            </div>

            <div className="border-b border-black border-dashed pb-1 mb-1">
                <div className="flex justify-between">
                    <span>Date:</span>
                    <span>{formatDate(sale.created_at)}</span>
                </div>
                <div className="flex justify-between">
                    <span>Rec #:</span>
                    <span>{sale.id}</span>
                </div>
                {sale.customer && (
                    <div className="flex justify-between">
                        <span>Cust:</span>
                        <span className="truncate max-w-[100px]">{sale.customer.name}</span>
                    </div>
                )}
                {!sale.customer && sale.walk_in_name && (
                    <div className="flex justify-between">
                        <span>Cust:</span>
                        <span className="truncate max-w-[100px]">{sale.walk_in_name} (W)</span>
                    </div>
                )}
            </div>

            <table className="w-full text-left mb-2">
                <thead>
                    <tr className="border-b border-black border-dashed">
                        <th className="py-1 w-[45%]">Item</th>
                        <th className="py-1 text-right w-[15%]">Qty</th>
                        <th className="py-1 text-right w-[40%]">Amt</th>
                    </tr>
                </thead>
                <tbody>
                    {sale.items.map((item: any, index: number) => (
                        <tr key={index}>
                            <td className="py-1 align-top pr-1">
                                {item.product ? (
                                    <span className="break-words">{item.product.name}</span>
                                ) : (
                                    <span>
                                        {item.glass_inventory?.glass_stock_type?.name || 'Glass'}
                                        <div className="text-[9px] text-gray-600">
                                            {item.width_in}"x{item.height_in}"
                                        </div>
                                    </span>
                                )}
                            </td>
                            <td className="py-1 text-right align-top">{item.quantity}</td>
                            <td className="py-1 text-right align-top">{parseFloat(item.total_price).toFixed(2)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <div className="border-t border-black border-dashed pt-1 space-y-0.5 font-bold text-[11px]">
                {/* Subtotal could be useful but we mostly care about Total and Discount */}
                {(sale.discount_amount || 0) > 0 && (
                    <div className="flex justify-between font-normal">
                        <span>Discount:</span>
                        <span>-{parseFloat(sale.discount_amount).toFixed(2)}</span>
                    </div>
                )}
                <div className="flex justify-between">
                    <span>Total:</span>
                    <span>{parseFloat(sale.total_amount).toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-normal">
                    <span>Paid:</span>
                    <span>{parseFloat(sale.paid_amount).toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-normal">
                    <span>Change:</span>
                    <span>{(parseFloat(sale.paid_amount) - parseFloat(sale.total_amount) > 0 ? parseFloat(sale.paid_amount) - parseFloat(sale.total_amount) : 0).toFixed(2)}</span>
                </div>
                {parseFloat(sale.due_amount) > 0 && (
                    <div className="flex justify-between text-red-600 print:text-black">
                        <span>Due:</span>
                        <span>{parseFloat(sale.due_amount).toFixed(2)}</span>
                    </div>
                )}
            </div>

            <div className="text-center mt-4 text-[9px]">
                <p>*** THANK YOU ***</p>
            </div>
        </div>
    );
});

Receipt.displayName = 'Receipt';
