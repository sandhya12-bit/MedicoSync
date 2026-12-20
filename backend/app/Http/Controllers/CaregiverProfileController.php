<?php

namespace App\Http\Controllers;

use App\Http\Requests\CaregiverProfileRequest;
use Illuminate\Http\JsonResponse;

class CaregiverProfileController extends Controller
{
    public function show(\Illuminate\Http\Request $request): JsonResponse
    {
        $profile = $request->user()->caregiverProfile()->first();

        return response()->json([
            'data' => $profile,
            'exists' => $profile !== null,
        ]);
    }

    public function store(CaregiverProfileRequest $request): JsonResponse
    {
        $user = $request->user();
        if ($user->caregiverProfile()->exists()) {
            return response()->json(['message' => 'A caregiver profile already exists.'], 409);
        }

        $profile = $user->caregiverProfile()->create($request->validated());

        return response()->json([
            'message' => 'Caregiver profile created successfully.',
            'data' => $profile,
            'exists' => true,
        ], 201);
    }

    public function update(CaregiverProfileRequest $request): JsonResponse
    {
        $profile = $request->user()->caregiverProfile()->first();
        abort_if(! $profile, 404, 'Caregiver profile not found.');

        $profile->update($request->validated());

        return response()->json([
            'message' => 'Caregiver profile updated successfully.',
            'data' => $profile->fresh(),
            'exists' => true,
        ]);
    }
}
