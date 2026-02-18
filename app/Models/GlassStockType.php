<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class GlassStockType extends Model
{
    use HasFactory;

    protected $fillable = [
        'glass_type_id',
        'glass_grade_id',
        'thickness',
        'name',
        'description',
        'cost_per_sq_ft',
        'selling_price',
    ];

    protected $casts = [
        'thickness' => 'float',
        'cost_per_sq_ft' => 'float',
        'selling_price' => 'float',
    ];

    /**
     * Define the relationship to the GlassType model.
     */
    public function glassType(): BelongsTo
    {
        return $this->belongsTo(GlassType::class);
    }

    /**
     * Define the relationship to the GlassGrade model.
     */
    public function glassGrade(): BelongsTo
    {
        return $this->belongsTo(GlassGrade::class);
    }
    
    /**
     * We will use a model event to automatically build the 'name'
     * before the model is saved to the database.
     */
    protected static function boot()
    {
        parent::boot();

        static::saving(function ($model) {
            // Eager load relationships if IDs are set and relations aren't loaded
            if ($model->glass_type_id && !$model->relationLoaded('glassType')) {
                $model->load('glassType');
            }
            if ($model->glass_grade_id && !$model->relationLoaded('glassGrade')) {
                $model->load('glassGrade');
            }

            // Generate the name
            if ($model->glassType && $model->glassGrade) {
                $model->name = $model->thickness . 'mm ' . $model->glassType->name . ' ' . $model->glassGrade->name;
            }
        });
    }
}