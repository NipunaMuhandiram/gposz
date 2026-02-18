<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class GlassGrade extends Model
{
    use HasFactory;
    protected $fillable = ['name', 'price_multiplier', 'description'];
    protected $casts = ['price_multiplier' => 'float'];

    public function stockTypes()
    {
        return $this->hasMany(GlassStockType::class);
    }
}