<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CaregiverProfileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'phone' => ['required', 'string', 'max:30', 'regex:/^[+\d][\d\s()-]{6,29}$/'],
            'date_of_birth' => ['nullable', 'date', 'before:today'],
            'gender' => ['nullable', 'string', 'max:50'],
            'address' => ['nullable', 'string', 'max:255'],
            'city' => ['nullable', 'string', 'max:100'],
            'relationship_to_patient' => ['required', 'string', 'max:100', Rule::in(['family', 'friend', 'professional'])],
            'caregiver_type' => ['required', 'string', 'max:50', Rule::in(['family', 'professional', 'volunteer'])],
            'organisation' => ['nullable', 'string', 'max:255'],
            'qualification' => ['nullable', 'string', 'max:255'],
            'years_of_experience' => ['nullable', 'integer', 'min:0', 'max:60'],
            'availability' => ['nullable', 'string', 'max:255'],
            'emergency_contact_name' => ['nullable', 'string', 'max:255'],
            'emergency_contact_phone' => ['nullable', 'string', 'max:30', 'regex:/^[+\d][\d\s()-]{6,29}$/'],
            'bio' => ['nullable', 'string', 'max:5000'],
        ];
    }
}
