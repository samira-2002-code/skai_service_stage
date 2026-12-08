<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\SellerShop;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'phone' => ['required', 'string', 'max:24', 'unique:users,phone', 'regex:/^(?:\+212|0)[5-7]\d{8}$/'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
            'role' => ['required', Rule::in(['buyer', 'seller'])],
            'shop_name' => ['required_if:role,seller', 'nullable', 'string', 'max:120'],
            'accepted_terms' => ['accepted'],
        ]);

        $user = DB::transaction(function () use ($validated) {
            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'phone' => $validated['phone'],
                'password' => $validated['password'],
                'role' => $validated['role'],
                'status' => 'active',
            ]);

            if ($user->role === 'seller') {
                SellerShop::create([
                    'user_id' => $user->id,
                    'name' => $validated['shop_name'],
                    'slug' => Str::slug($validated['shop_name']).'-'.Str::lower(Str::random(6)),
                    'phone' => $user->phone,
                ]);
            }

            return $user;
        });

        Auth::login($user);
        $request->session()->regenerate();

        return response()->json(['data' => new UserResource($user->load('shop'))], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'identifier' => ['required', 'string'],
            'password' => ['required', 'string'],
            'remember' => ['sometimes', 'boolean'],
        ]);

        $user = User::query()
            ->where('email', $validated['identifier'])
            ->orWhere('phone', $validated['identifier'])
            ->first();

        if (! $user || $user->status !== 'active' || ! Hash::check($validated['password'], $user->password)) {
            throw ValidationException::withMessages([
                'identifier' => ['Les identifiants sont invalides ou le compte est suspendu.'],
            ]);
        }

        Auth::login($user, $validated['remember'] ?? false);
        $request->session()->regenerate();

        return response()->json(['data' => new UserResource($user->load('shop'))]);
    }

    public function logout(Request $request): JsonResponse
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json(['message' => 'Déconnexion réussie.']);
    }

    public function user(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user || $user->status !== 'active') {
            return response()->json(['data' => null]);
        }

        return response()->json(['data' => new UserResource($user->load('shop'))]);
    }

    public function updateProfile(Request $request): UserResource
    {
        $user = $request->user();
        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'phone' => ['sometimes', 'nullable', 'string', 'max:24', 'regex:/^(?:\+212|0)[5-7]\d{8}$/', Rule::unique('users', 'phone')->ignore($user->id)],
        ]);

        $user->update($validated);

        return new UserResource($user->load('shop'));
    }
}
