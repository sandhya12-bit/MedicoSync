<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('health_conditions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('health_profile_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->text('description')->nullable();
            $table->date('diagnosis_date')->nullable();
            $table->enum('status', ['Active', 'Managed', 'Resolved']);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('health_conditions');
    }
};
