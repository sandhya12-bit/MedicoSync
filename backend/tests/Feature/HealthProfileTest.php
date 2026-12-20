<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class HealthProfileTest extends TestCase
{
    use RefreshDatabase;

    public function test_patient_can_manage_health_profile_and_children(): void
    {
        $patient = User::factory()->create();
        Sanctum::actingAs($patient);

        $this->getJson('/api/health-profile')->assertOk()->assertJson(['data' => null]);

        $this->postJson('/api/health-profile', [
            'blood_group' => 'A+',
            'height_cm' => 175,
            'weight_kg' => 70,
            'emergency_contact_name' => 'Sam',
            'emergency_relationship' => 'Sibling',
            'emergency_phone' => '555-0100',
        ])->assertCreated();

        $this->putJson('/api/health-profile', ['weight_kg' => 71])->assertOk();

        $this->postJson('/api/health-profile/allergies', [
            'name' => 'Pollen',
            'description' => 'Seasonal',
            'severity' => 'Moderate',
        ])->assertCreated();

        $allergyId = $patient->fresh()->healthProfile->allergies()->firstOrFail()->id;
        $this->putJson("/api/health-profile/allergies/$allergyId", [
            'name' => 'Pollen',
            'description' => 'Seasonal allergy',
            'severity' => 'Severe',
        ])->assertOk();
        $this->deleteJson("/api/health-profile/allergies/$allergyId")->assertOk();

        $this->postJson('/api/health-profile/conditions', [
            'name' => 'Asthma',
            'description' => 'Exercise induced',
            'diagnosis_date' => '2020-01-01',
            'status' => 'Managed',
        ])->assertCreated();
    }

    public function test_patient_cannot_modify_another_patients_record(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();
        $profile = $owner->healthProfile()->create(['blood_group' => 'O+']);
        $allergy = $profile->allergies()->create([
            'name' => 'Peanuts',
            'description' => null,
            'severity' => 'Severe',
        ]);

        Sanctum::actingAs($other);

        $this->putJson("/api/health-profile/allergies/$allergy->id", [
            'name' => 'Changed',
            'description' => null,
            'severity' => 'Mild',
        ])->assertNotFound();
    }

    public function test_validation_errors_are_returned(): void
    {
        $patient = User::factory()->create();
        Sanctum::actingAs($patient);
        $patient->healthProfile()->create();

        $this->postJson('/api/health-profile/allergies', [
            'name' => '',
            'severity' => 'Unknown',
        ])->assertUnprocessable();

        $patient->healthProfile()->delete();
        $this->postJson('/api/health-profile', [
            'blood_group' => 'Invalid',
            'height_cm' => 500,
        ])->assertUnprocessable();
    }
}
