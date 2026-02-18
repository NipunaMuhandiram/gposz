<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class GlassInventory extends Model
{
    use HasFactory;
    
    // Set the table name explicitly as Laravel might guess 'glass_inventories'
    protected $table = 'glass_inventory'; 

    protected $fillable = [
        'glass_stock_type_id', 'purchase_item_id', 'batch_number', 'location',
       'initial_width_in', 'initial_height_in', // <-- ADDED
        'initial_sq_ft', 'current_sq_ft', 'status'
    ];
    
    protected $casts = [
        'initial_width_in' => 'float', // <-- ADDED
        'initial_height_in' => 'float', // <-- ADDED
        'initial_sq_ft' => 'float',
        'current_sq_ft' => 'float',
        
    ];

    public function glassStockType(): BelongsTo
    {
        return $this->belongsTo(GlassStockType::class);
    }
    
    public function purchaseItem(): BelongsTo
    {
        return $this->belongsTo(PurchaseItem::class);
    }
}