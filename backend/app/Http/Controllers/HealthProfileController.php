<?php

namespace App\Http\Controllers;

use App\Models\Allergy;
use App\Models\HealthCondition;
use App\Models\HealthProfile;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class HealthProfileController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        $profile = $request->user()->healthProfile()->with(['allergies', 'healthConditions'])->first();

        return response()->json(['data' => $profile]);
    }

    public function store(Request $request): JsonResponse
    {
        if ($request->user()->healthProfile()->exists()) {
            return response()->json(['message' => 'A health profile already exists.'], 409);
        }

        $validated = $request->validate($this->profileRules());
        $profile = $request->user()->healthProfile()->create($validated);

        return response()->json([
            'message' => 'Health profile created successfully.',
            'data' => $profile->load(['allergies', 'healthConditions']),
        ], 201);
    }

    public function update(Request $request): JsonResponse
    {
        $profile = $this->ownedProfile($request);
        $validated = $request->validate($this->profileRules());
        $profile->update($validated);

        return response()->json([
            'message' => 'Health profile updated successfully.',
            'data' => $profile->fresh(['allergies', 'healthConditions']),
        ]);
    }

    public function allergies(Request $request): JsonResponse
    {
        $profile = $this->ownedProfile($request);

        return response()->json(['data' => $profile->allergies()->latest()->get()]);
    }

    public function storeAllergy(Request $request): JsonResponse
    {
        $profile = $this->ownedProfile($request);
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'severity' => ['required', Rule::in(['Mild', 'Moderate', 'Severe'])],
            'status' => ['required', Rule::in(['current', 'archived'])],
        ]);
        $validated['status'] = $validated['status'];
        $allergy = $profile->allergies()->create($validated);

        return response()->json(['message' => 'Allergy added successfully.', 'data' => $allergy], 201);
    }

    public function updateAllergy(Request $request, Allergy $allergy): JsonResponse
    {
        $this->authorizeChild($request, $allergy);
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'severity' => ['required', Rule::in(['Mild', 'Moderate', 'Severe'])],
            'status' => ['required', Rule::in(['current', 'archived'])],
        ]);
        $allergy->update($validated);

        return response()->json(['message' => 'Allergy updated successfully.', 'data' => $allergy->fresh()]);
    }

    public function destroyAllergy(Request $request, Allergy $allergy): JsonResponse
    {
        $this->authorizeChild($request, $allergy);
        $allergy->delete();

        return response()->json(['message' => 'Allergy deleted successfully.']);
    }

    public function conditions(Request $request): JsonResponse
    {
        $profile = $this->ownedProfile($request);

        return response()->json(['data' => $profile->healthConditions()->latest()->get()]);
    }

    public function storeCondition(Request $request): JsonResponse
    {
        $profile = $this->ownedProfile($request);
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'diagnosis_date' => ['nullable', 'date', 'before_or_equal:today'],
            'status' => ['required', Rule::in(['current', 'archived'])],
        ]);
        $validated['status'] = $validated['status'] === 'archived' ? 'Resolved' : 'Active';
        $condition = $profile->healthConditions()->create($validated);

        return response()->json(['message' => 'Health condition added successfully.', 'data' => $condition], 201);
    }

    public function updateCondition(Request $request, HealthCondition $condition): JsonResponse
    {
        $this->authorizeChild($request, $condition);
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'diagnosis_date' => ['nullable', 'date', 'before_or_equal:today'],
            'status' => ['required', Rule::in(['current', 'archived'])],
        ]);
        $validated['status'] = $validated['status'] === 'archived' ? 'Resolved' : 'Active';
        $condition->update($validated);

        return response()->json(['message' => 'Health condition updated successfully.', 'data' => $condition->fresh()]);
    }

    public function destroyCondition(Request $request, HealthCondition $condition): JsonResponse
    {
        $this->authorizeChild($request, $condition);
        $condition->delete();

        return response()->json(['message' => 'Health condition deleted successfully.']);
    }

    private function profileRules(): array
    {
        return [
            'blood_group' => ['nullable', Rule::in(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'])],
            'height_cm' => ['nullable', 'numeric', 'min:0', 'max:300'],
            'weight_kg' => ['nullable', 'numeric', 'min:0', 'max:1000'],
            'emergency_contact_name' => ['nullable', 'string', 'max:255'],
            'emergency_relationship' => ['nullable', 'string', 'max:255'],
            'emergency_phone' => ['nullable', 'string', 'max:30'],
        ];
    }

    private function ownedProfile(Request $request): HealthProfile
    {
        $profile = $request->user()->healthProfile()->first();
        abort_if(! $profile, 404, 'Health profile not found.');

        return $profile;
    }

    private function authorizeChild(Request $request, Allergy|HealthCondition $child): void
    {
        $profile = $request->user()->healthProfile()->first();
        abort_if(! $profile || $child->health_profile_id !== $profile->id, 404, 'Record not found.');
    }
}
