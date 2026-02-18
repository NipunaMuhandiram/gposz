<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Purchase extends Model
{
    use HasFactory;
    
    protected $fillable = [
        'supplier_id', 'user_id', 'purchase_date', 'invoice_number',
        'total_amount', 'paid_amount', 'due_amount', 'status', 'notes',
        'payment_due_date', 'invoice_path' // <--- Added
    ];

    protected $casts = [
        'purchase_date' => 'date',
        'payment_due_date' => 'date', // <--- Added
        'total_amount' => 'float',
        'paid_amount' => 'float',
        'due_amount' => 'float',
    ];

    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(PurchaseItem::class);
    }
}