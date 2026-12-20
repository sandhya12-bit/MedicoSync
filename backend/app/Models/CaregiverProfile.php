<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CaregiverProfile extends Model
{
    use HasFactory;

    protected $fillable = [
        'phone',
        'date_of_birth',
        'gender',
        'address',
        'city',
        'relationship_to_patient',
        'caregiver_type',
        'organisation',
        'qualification',
        'years_of_experience',
        'availability',
        'emergency_contact_name',
        'emergency_contact_phone',
        'bio',
    ];

    protected function casts(): array
    {
        return [
            'date_of_birth' => 'date',
            'years_of_experience' => 'integer',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
