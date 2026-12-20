<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class HealthProfile extends Model
{
    use HasFactory;

    protected $fillable = [
        'blood_group',
        'height_cm',
        'weight_kg',
        'emergency_contact_name',
        'emergency_relationship',
        'emergency_phone',
    ];

    protected function casts(): array
    {
        return [
            'height_cm' => 'decimal:2',
            'weight_kg' => 'decimal:2',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function allergies(): HasMany
    {
        return $this->hasMany(Allergy::class);
    }

    public function healthConditions(): HasMany
    {
        return $this->hasMany(HealthCondition::class);
    }
}
