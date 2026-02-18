<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PurchaseItem extends Model
{
    use HasFactory;
    
    protected $fillable = [
        'purchase_id', 'glass_stock_type_id', 'quantity',
        'sheet_width_in', 'sheet_height_in', // <-- ADDED
        'cost_per_sq_ft', 'total_cost', 'sheet_sq_ft'
    ];

    protected $casts = [
        'quantity' => 'integer',
        'sheet_width_in' => 'float', // <-- ADDED
        'sheet_height_in' => 'float', // <-- ADDED
        'cost_per_sq_ft' => 'float',
        'total_cost' => 'float',
        'sheet_sq_ft' => 'float',
    ];

    public function purchase(): BelongsTo
    {
        return $this->belongsTo(Purchase::class);
    }

    public function glassStockType(): BelongsTo
    {
        return $this->belongsTo(GlassStockType::class);
    }
    
    public function inventorySheets(): HasMany
    {
        return $this->hasMany(GlassInventory::class);
    }
}