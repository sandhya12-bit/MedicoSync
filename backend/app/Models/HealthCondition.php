<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class HealthCondition extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'description',
        'diagnosis_date',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'diagnosis_date' => 'date',
        ];
    }

    public function healthProfile(): BelongsTo
    {
        return $this->belongsTo(HealthProfile::class);
    }
}
