<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SaleItem extends Model
{
    use HasFactory;

    protected $fillable = [
        'sale_id', 'inventory_id', 'product_id','width_in', 'height_in', // <-- ADDED
        'quantity', 'sq_ft_sold', 'unit_price', 'total_price'
    ];
    
    protected $casts = [
        'width_in' => 'float', // <-- ADDED
        'height_in' => 'float', // <-- ADDED
        'quantity' => 'integer',
        'sq_ft_sold' => 'float',
        'unit_price' => 'float',
        'total_price' => 'float',
    ];

    public function sale(): BelongsTo
    {
        return $this->belongsTo(Sale::class);
    }

    /**
     * Get the glass inventory sheet this item came from.
     */
    public function glassInventory(): BelongsTo
    {
        return $this->belongsTo(GlassInventory::class, 'inventory_id');
    }

    /**
     * Get the standard product this item refers to.
     */
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }
}