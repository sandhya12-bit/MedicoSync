<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Allergy extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'description',
        'severity',
        'status',
    ];

    public function healthProfile(): BelongsTo
    {
        return $this->belongsTo(HealthProfile::class);
    }
}
