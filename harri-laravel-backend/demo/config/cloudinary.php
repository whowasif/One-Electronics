<?php
return [
    // Optional full URL: cloudinary://<api_key>:<api_secret>@<cloud_name>?secure=true
    // Must be non-null; the package reads 'cloud_url'
    'cloud_url' => env('CLOUDINARY_URL', ''),
    'cloud_name' => env('CLOUDINARY_CLOUD_NAME'),
    'api_key'    => env('CLOUDINARY_API_KEY'),
    'api_secret' => env('CLOUDINARY_API_SECRET'),
    'secure'     => true,
    'upload_folder' => env('CLOUDINARY_UPLOAD_FOLDER', 'products'),
    // Set to false in local/dev on Windows if cURL CA bundle is missing
    // Proper fix: configure php.ini curl.cainfo to a valid cacert.pem
    'verify_ssl' => env('CLOUDINARY_VERIFY_SSL', true),
];
