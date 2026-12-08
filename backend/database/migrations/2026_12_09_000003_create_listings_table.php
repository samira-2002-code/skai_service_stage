<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('listings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('seller_shop_id')->constrained()->cascadeOnDelete();
            $table->foreignId('category_id')->constrained()->restrictOnDelete();
            $table->string('title');
            $table->string('slug')->unique();
            $table->text('description');
            $table->decimal('price', 12, 2);
            $table->string('brand', 100)->nullable()->index();
            $table->string('reference', 100)->nullable()->index();
            $table->string('compatibility')->nullable();
            $table->enum('condition', ['new', 'used', 'refurbished'])->index();
            $table->unsignedInteger('quantity')->default(1);
            $table->string('city', 100)->index();
            $table->enum('status', ['draft', 'pending', 'active', 'unavailable', 'rejected', 'suspended'])->default('pending')->index();
            $table->foreignId('moderated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('moderated_at')->nullable();
            $table->text('moderation_note')->nullable();
            $table->timestamps();

            $table->index(['status', 'category_id', 'price']);
            $table->index(['status', 'city', 'condition']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('listings');
    }
};
