<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        foreach ([
            'Moteur',
            'Freinage',
            'Carrosserie',
            'Éclairage',
            'Suspension',
            'Électronique',
        ] as $order => $name) {
            Category::updateOrCreate(
                ['slug' => str($name)->slug()],
                ['name' => $name, 'is_active' => true, 'sort_order' => $order],
            );
        }
    }
}
