-- ============================================================
-- HARRI (One Electronics) - Complete Database Schema
-- Generated from Laravel migrations
-- Database: MySQL / MariaDB (production) or SQLite (dev)
-- ============================================================

-- -----------------------------------------------------------
-- Users (Laravel default)
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(255) NOT NULL,
    `email` VARCHAR(255) NOT NULL UNIQUE,
    `email_verified_at` TIMESTAMP NULL,
    `password` VARCHAR(255) NOT NULL,
    `remember_token` VARCHAR(100) NULL,
    `created_at` TIMESTAMP NULL,
    `updated_at` TIMESTAMP NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------
-- Cache (Laravel default)
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `cache` (
    `key` VARCHAR(255) NOT NULL PRIMARY KEY,
    `value` MEDIUMTEXT NOT NULL,
    `expiration` INT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `cache_locks` (
    `key` VARCHAR(255) NOT NULL PRIMARY KEY,
    `owner` VARCHAR(255) NOT NULL,
    `expiration` INT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------
-- Jobs (Laravel default)
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `jobs` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `queue` VARCHAR(255) NOT NULL,
    `payload` LONGTEXT NOT NULL,
    `attempts` TINYINT UNSIGNED NOT NULL,
    `reserved_at` INT UNSIGNED NULL,
    `available_at` INT UNSIGNED NOT NULL,
    `created_at` INT UNSIGNED NOT NULL,
    INDEX `jobs_queue_index` (`queue`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------
-- Personal Access Tokens (Sanctum)
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `personal_access_tokens` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `tokenable_type` VARCHAR(255) NOT NULL,
    `tokenable_id` BIGINT UNSIGNED NOT NULL,
    `name` VARCHAR(255) NOT NULL,
    `token` VARCHAR(64) NOT NULL UNIQUE,
    `abilities` TEXT NULL,
    `last_used_at` TIMESTAMP NULL,
    `expires_at` TIMESTAMP NULL,
    `created_at` TIMESTAMP NULL,
    `updated_at` TIMESTAMP NULL,
    INDEX `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`, `tokenable_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------
-- Admin Users
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `admin_user` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `username` VARCHAR(255) NOT NULL UNIQUE,
    `email` VARCHAR(255) NOT NULL UNIQUE,
    `password_hash` VARCHAR(255) NOT NULL,
    `full_name` VARCHAR(255) NOT NULL,
    `role` VARCHAR(255) NOT NULL DEFAULT 'admin',
    `is_active` TINYINT NOT NULL DEFAULT 1,
    `last_login` DATETIME NULL,
    `phone` VARCHAR(255) NULL,
    `profile_pic` VARCHAR(255) NULL,
    `created_at` DATETIME NOT NULL,
    INDEX `admin_user_email_is_active_index` (`email`, `is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------
-- Admin Roles
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `admin_roles` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(255) NOT NULL UNIQUE,
    `permissions` JSON NULL,
    `created_at` TIMESTAMP NULL,
    `updated_at` TIMESTAMP NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------
-- Product Categories
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `product_category` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(255) NOT NULL,
    `description` TEXT NULL,
    `picture` VARCHAR(255) NULL,
    `picture_public_id` VARCHAR(255) NULL,
    `created_at` TIMESTAMP NULL,
    `updated_at` TIMESTAMP NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------
-- Products
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `products` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(255) NOT NULL,
    `description` TEXT NULL,
    `category_id` BIGINT UNSIGNED NOT NULL,
    `price` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    `brand` VARCHAR(255) NULL,
    `product_type` VARCHAR(255) NULL,
    `model` VARCHAR(255) NULL,
    `stock` INT NOT NULL DEFAULT 0,
    `image_url` LONGTEXT NULL,
    `image_public_id` VARCHAR(255) NULL,
    `specs` JSON NULL,
    `wattage` VARCHAR(255) NULL,
    `battery_capacity` VARCHAR(255) NULL,
    `switch_type` VARCHAR(255) NULL,
    `socket_type` VARCHAR(255) NULL,
    `features` JSON NULL,
    `is_featured` TINYINT(1) NOT NULL DEFAULT 0,
    `is_top_rated` TINYINT(1) NOT NULL DEFAULT 0,
    `is_best_selling` TINYINT(1) NOT NULL DEFAULT 0,
    `is_latest_product` TINYINT(1) NOT NULL DEFAULT 0,
    `coupon_id` BIGINT UNSIGNED NULL,
    `video_url` VARCHAR(255) NULL,
    `video_public_id` VARCHAR(255) NULL,
    `created_at` TIMESTAMP NULL,
    `updated_at` TIMESTAMP NULL,
    INDEX `products_category_id_index` (`category_id`),
    CONSTRAINT `products_coupon_id_foreign` FOREIGN KEY (`coupon_id`) REFERENCES `coupons` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------
-- Coupons
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `coupons` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `coupon_name` VARCHAR(255) NOT NULL,
    `coupon_type` VARCHAR(255) NOT NULL COMMENT 'percentage | fixed | free_shipping',
    `amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    `expire_date` DATE NULL,
    `coupon_code` VARCHAR(255) NOT NULL UNIQUE,
    `terms` TEXT NULL,
    `active` TINYINT(1) NOT NULL DEFAULT 1,
    `minimum_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    `created_at` TIMESTAMP NULL,
    `updated_at` TIMESTAMP NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------
-- Orders
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `orders` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `user_id` BIGINT UNSIGNED NULL,
    `name` VARCHAR(255) NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `phone` VARCHAR(255) NOT NULL,
    `address` TEXT NOT NULL,
    `city` VARCHAR(255) NOT NULL,
    `zip_code` VARCHAR(255) NOT NULL,
    `country` VARCHAR(255) NOT NULL,
    `payment_method` VARCHAR(255) NOT NULL,
    `payment_details` TEXT NULL,
    `order_notes` TEXT NULL,
    `subtotal` DECIMAL(10,2) NOT NULL,
    `shipping` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    `tax` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    `total` DECIMAL(10,2) NOT NULL,
    `status` VARCHAR(255) NOT NULL DEFAULT 'pending',
    `created_at` TIMESTAMP NULL,
    `updated_at` TIMESTAMP NULL,
    CONSTRAINT `orders_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------
-- Order Items
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `order_items` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `order_id` BIGINT UNSIGNED NOT NULL,
    `product_id` BIGINT UNSIGNED NOT NULL,
    `quantity` INT NOT NULL,
    `unit_price` DECIMAL(10,2) NOT NULL,
    `line_total` DECIMAL(10,2) NOT NULL,
    `created_at` TIMESTAMP NULL,
    `updated_at` TIMESTAMP NULL,
    CONSTRAINT `order_items_order_id_foreign` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
    CONSTRAINT `order_items_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------
-- Homepage Images / Banners
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `homepage_images` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `image_url` VARCHAR(255) NOT NULL,
    `alt_text` VARCHAR(255) NULL,
    `title` VARCHAR(255) NULL,
    `subtitle` VARCHAR(255) NULL,
    `button_text` VARCHAR(255) NULL,
    `button_link` VARCHAR(255) NULL,
    `display_order` INT UNSIGNED NOT NULL DEFAULT 1,
    `visible` TINYINT(1) NOT NULL DEFAULT 1,
    `created_at` TIMESTAMP NULL,
    `updated_at` TIMESTAMP NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------
-- Messages (Contact Form Submissions)
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `messages` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(255) NOT NULL,
    `email` VARCHAR(255) NULL,
    `phone` VARCHAR(255) NULL,
    `subject` VARCHAR(255) NULL,
    `message` TEXT NOT NULL,
    `status` VARCHAR(50) NOT NULL DEFAULT 'unread',
    `submitted_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------
-- Portfolio
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `portfolio` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `title` VARCHAR(255) NOT NULL,
    `section1` TEXT NULL,
    `section2` TEXT NULL,
    `section3` TEXT NULL,
    `section4` TEXT NULL,
    `section5` TEXT NULL,
    `image1_url` VARCHAR(255) NULL,
    `image2_url` VARCHAR(255) NULL,
    `image3_url` VARCHAR(255) NULL,
    `image4_url` VARCHAR(255) NULL,
    `published_at` TIMESTAMP NULL,
    `created_at` TIMESTAMP NULL,
    `updated_at` TIMESTAMP NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------
-- Blog
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `blog` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `title` VARCHAR(255) NOT NULL,
    `slug` VARCHAR(255) NULL,
    `section1` TEXT NULL,
    `section2` TEXT NULL,
    `section3` TEXT NULL,
    `section4` TEXT NULL,
    `section5` TEXT NULL,
    `image1_url` VARCHAR(255) NULL,
    `image2_url` VARCHAR(255) NULL,
    `image3_url` VARCHAR(255) NULL,
    `image4_url` VARCHAR(255) NULL,
    `image1_public_id` VARCHAR(255) NULL,
    `image2_public_id` VARCHAR(255) NULL,
    `image3_public_id` VARCHAR(255) NULL,
    `image4_public_id` VARCHAR(255) NULL,
    `published_at` TIMESTAMP NULL,
    `author_id` BIGINT UNSIGNED NULL,
    `created_at` TIMESTAMP NULL,
    `updated_at` TIMESTAMP NULL,
    CONSTRAINT `blog_author_id_foreign` FOREIGN KEY (`author_id`) REFERENCES `admin_user` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------
-- About
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `about` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `heading` VARCHAR(255) NULL,
    `section1` TEXT NULL,
    `section2` TEXT NULL,
    `section3` TEXT NULL,
    `section4` TEXT NULL,
    `section5` TEXT NULL,
    `image1_url` VARCHAR(255) NULL,
    `image2_url` VARCHAR(255) NULL,
    `image3_url` VARCHAR(255) NULL,
    `image4_url` VARCHAR(255) NULL,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------
-- Contacts (Company Info)
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `contacts` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `head_quarter` VARCHAR(500) NULL,
    `factory` VARCHAR(500) NULL,
    `emails` VARCHAR(500) NULL,
    `phones` VARCHAR(500) NULL,
    `whatsapp` VARCHAR(255) NULL,
    `business_hours` TEXT NULL,
    `address_coordinate` TEXT NULL,
    `insta` VARCHAR(255) NULL,
    `fb` VARCHAR(255) NULL,
    `youtube` VARCHAR(255) NULL,
    `linkedin` VARCHAR(255) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------
-- Media (News / Press)
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `media` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `media_type` VARCHAR(100) NULL,
    `date` DATE NULL,
    `title` VARCHAR(255) NOT NULL,
    `short_details` TEXT NULL,
    `full_news` LONGTEXT NULL,
    `featured` TINYINT(1) NOT NULL DEFAULT 0,
    `image` VARCHAR(512) NULL,
    `image_public_id` VARCHAR(255) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------
-- Application Posts (Job Listings)
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `application_post` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `position` VARCHAR(255) NOT NULL,
    `title` VARCHAR(255) NOT NULL,
    `short_details` TEXT NULL,
    `location` VARCHAR(255) NULL,
    `job_type` VARCHAR(100) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------
-- Applications (Job Applications)
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `application` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(255) NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `phone` VARCHAR(50) NULL,
    `cv` VARCHAR(512) NULL,
    `application_post_id` BIGINT UNSIGNED NULL,
    `position` VARCHAR(255) NULL,
    INDEX `application_application_post_id_index` (`application_post_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------
-- Category Spec Templates
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `category_spec_templates` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `category_id` BIGINT UNSIGNED NOT NULL,
    `spec_fields` JSON NOT NULL COMMENT 'Array of spec field definitions for the category',
    `created_at` TIMESTAMP NULL,
    `updated_at` TIMESTAMP NULL,
    CONSTRAINT `category_spec_templates_category_id_foreign` FOREIGN KEY (`category_id`) REFERENCES `product_category` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------
-- Analytics Events
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `analytics_events` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `event_type` VARCHAR(100) NOT NULL,
    `event_data` JSON NULL,
    `ip_address` VARCHAR(45) NULL,
    `user_agent` VARCHAR(500) NULL,
    `session_id` VARCHAR(255) NULL,
    `created_at` TIMESTAMP NULL,
    `updated_at` TIMESTAMP NULL,
    INDEX `analytics_events_event_type_index` (`event_type`),
    INDEX `analytics_events_created_at_index` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- END OF SCHEMA
-- ============================================================
