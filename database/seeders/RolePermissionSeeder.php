<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class RolePermissionSeeder extends Seeder
{
    public function run(): void
    {
        $permissions = [
            // Dashboard
            'dashboard.view',

            // Pages
            'pages.view',
            'pages.create',
            'pages.update',
            'pages.delete',
            'pages.publish',

            // Posts / Berita
            'posts.view',
            'posts.create',
            'posts.update',
            'posts.delete',
            'posts.publish',

            // Categories
            'categories.view',
            'categories.create',
            'categories.update',
            'categories.delete',

            // Events / Agenda
            'events.view',
            'events.create',
            'events.update',
            'events.delete',

            // Announcements
            'announcements.view',
            'announcements.create',
            'announcements.update',
            'announcements.delete',
            'announcements.publish',

            // Programs
            'programs.view',
            'programs.create',
            'programs.update',
            'programs.delete',

            // Teachers
            'teachers.view',
            'teachers.create',
            'teachers.update',
            'teachers.delete',

            // Achievements
            'achievements.view',
            'achievements.create',
            'achievements.update',
            'achievements.delete',

            // Gallery
            'galleries.view',
            'galleries.create',
            'galleries.update',
            'galleries.delete',

            // Media
            'media.view',
            'media.upload',
            'media.update',
            'media.delete',

            // Videos
            'videos.view',
            'videos.create',
            'videos.update',
            'videos.delete',
            'videos.publish',

            // Social Media
            'social_links.view',
            'social_links.create',
            'social_links.update',
            'social_links.delete',

            // Menus
            'menus.view',
            'menus.create',
            'menus.update',
            'menus.delete',

            // Page Builder
            'page_builder.view',
            'page_builder.create',
            'page_builder.update',
            'page_builder.delete',
            'page_builder.publish',

            // Users
            'users.view',
            'users.create',
            'users.update',
            'users.delete',

            // Settings
            'settings.view',
            'settings.update',

            // Activity Logs
            'activity_logs.view',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate([
                'name' => $permission,
                'guard_name' => 'web',
            ]);
        }

        /*
        |--------------------------------------------------------------------------
        | Super Admin
        |--------------------------------------------------------------------------
        */

        $superAdmin = Role::firstOrCreate([
            'name' => 'Super Admin',
            'guard_name' => 'web',
        ]);

        $superAdmin->syncPermissions(Permission::all());

        /*
        |--------------------------------------------------------------------------
        | Administrator
        |--------------------------------------------------------------------------
        */

        $administrator = Role::firstOrCreate([
            'name' => 'Administrator',
            'guard_name' => 'web',
        ]);

        $administrator->syncPermissions([
            'dashboard.view',

            'pages.view',
            'pages.create',
            'pages.update',
            'pages.delete',
            'pages.publish',

            'posts.view',
            'posts.create',
            'posts.update',
            'posts.delete',
            'posts.publish',

            'categories.view',
            'categories.create',
            'categories.update',
            'categories.delete',

            'events.view',
            'events.create',
            'events.update',
            'events.delete',

            'announcements.view',
            'announcements.create',
            'announcements.update',
            'announcements.delete',
            'announcements.publish',

            'programs.view',
            'programs.create',
            'programs.update',
            'programs.delete',

            'teachers.view',
            'teachers.create',
            'teachers.update',
            'teachers.delete',

            'achievements.view',
            'achievements.create',
            'achievements.update',
            'achievements.delete',

            'galleries.view',
            'galleries.create',
            'galleries.update',
            'galleries.delete',

            'media.view',
            'media.upload',
            'media.update',
            'media.delete',

            'videos.view',
            'videos.create',
            'videos.update',
            'videos.delete',
            'videos.publish',

            'social_links.view',
            'social_links.create',
            'social_links.update',
            'social_links.delete',

            'menus.view',
            'menus.create',
            'menus.update',
            'menus.delete',

            'page_builder.view',
            'page_builder.create',
            'page_builder.update',
            'page_builder.delete',
            'page_builder.publish',

            'users.view',
            'users.create',
            'users.update',
            'users.delete',

            'settings.view',
            'settings.update',

            'activity_logs.view',
        ]);

        /*
        |--------------------------------------------------------------------------
        | Editor
        |--------------------------------------------------------------------------
        */

        $editor = Role::firstOrCreate([
            'name' => 'Editor',
            'guard_name' => 'web',
        ]);

        $editor->syncPermissions([
            'dashboard.view',

            'pages.view',
            'pages.create',
            'pages.update',
            'pages.publish',

            'posts.view',
            'posts.create',
            'posts.update',
            'posts.publish',

            'categories.view',
            'categories.create',
            'categories.update',

            'events.view',
            'events.create',
            'events.update',
            'events.delete',

            'announcements.view',
            'announcements.create',
            'announcements.update',
            'announcements.publish',

            'programs.view',
            'programs.create',
            'programs.update',

            'teachers.view',
            'teachers.create',
            'teachers.update',

            'achievements.view',
            'achievements.create',
            'achievements.update',

            'galleries.view',
            'galleries.create',
            'galleries.update',
            'galleries.delete',

            'media.view',
            'media.upload',
            'media.update',

            'videos.view',
            'videos.create',
            'videos.update',
            'videos.publish',

            'social_links.view',
            'social_links.update',

            'menus.view',
            'menus.update',

            'page_builder.view',
            'page_builder.create',
            'page_builder.update',
            'page_builder.publish',
        ]);

        /*
        |--------------------------------------------------------------------------
        | Author
        |--------------------------------------------------------------------------
        */

        $author = Role::firstOrCreate([
            'name' => 'Author',
            'guard_name' => 'web',
        ]);

        $author->syncPermissions([
            'dashboard.view',

            'posts.view',
            'posts.create',
            'posts.update',

            'categories.view',

            'events.view',
            'events.create',
            'events.update',

            'announcements.view',
            'announcements.create',
            'announcements.update',

            'media.view',
            'media.upload',

            'videos.view',
            'videos.create',
            'videos.update',
        ]);

        /*
        |--------------------------------------------------------------------------
        | Operator
        |--------------------------------------------------------------------------
        */

        $operator = Role::firstOrCreate([
            'name' => 'Operator',
            'guard_name' => 'web',
        ]);

        $operator->syncPermissions([
            'dashboard.view',

            'posts.view',
            'posts.create',
            'posts.update',

            'events.view',
            'events.create',
            'events.update',

            'announcements.view',
            'announcements.create',
            'announcements.update',

            'galleries.view',
            'galleries.create',
            'galleries.update',

            'media.view',
            'media.upload',

            'videos.view',
            'videos.create',
            'videos.update',
        ]);
    }
}