<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;

class CreateAdminUser extends Command
{
    protected $signature = 'app:create-admin {email}';

    protected $description = 'Create an administrator account from the command line';

    public function handle(): int
    {
        $email = $this->argument('email');
        if (! filter_var($email, FILTER_VALIDATE_EMAIL) || User::where('email', $email)->exists()) {
            $this->error('L’adresse email est invalide ou déjà utilisée.');

            return self::FAILURE;
        }

        $name = $this->ask('Nom de l’administrateur');
        $password = $this->secret('Mot de passe (12 caractères minimum)');
        $confirmation = $this->secret('Confirmer le mot de passe');

        if (! $name || ! $password || strlen($password) < 12 || $password !== $confirmation) {
            $this->error('Le nom et deux mots de passe identiques d’au moins 12 caractères sont requis.');

            return self::FAILURE;
        }

        User::create([
            'name' => $name,
            'email' => $email,
            'password' => Hash::make($password),
            'role' => 'admin',
            'status' => 'active',
        ]);

        $this->info('Compte administrateur créé.');

        return self::SUCCESS;
    }
}
