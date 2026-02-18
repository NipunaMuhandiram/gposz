<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Sale extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id', 'customer_id', 'terminal_id', 'invoice_number',
        'total_amount', 'paid_amount', 'due_amount', 'status', 'notes',
        'walk_in_name', 'walk_in_mobile', 'discount_amount'
    ];

    protected $casts = [
        'total_amount' => 'float',
        'paid_amount' => 'float',
        'due_amount' => 'float',
    ];

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    // public function terminal(): BelongsTo
    // {
    //     return $this->belongsTo(Terminal::class);
    // }
    
    public function items(): HasMany
    {
        return $this->hasMany(SaleItem::class);
    }
}