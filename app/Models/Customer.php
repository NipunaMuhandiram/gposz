<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Customer extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'name',
        'phone',
        'email',
        'address',
        'status',
        'discount_type',
        'discount_value',
    ];

    // We will add relationships here later, for example:
    // public function sales()
    // {
    //     return $this->hasMany(Sale::class);
    // }
}