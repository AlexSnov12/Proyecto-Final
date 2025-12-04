<?php
// Configuración para Render MySQL
$host = getenv('MYSQLHOST') ?: 'localhost';
$port = getenv('MYSQLPORT') ?: '3306';
$dbname = getenv('MYSQLDATABASE') ?: 'evento_db';
$username = getenv('MYSQLUSER') ?: 'root';
$password = getenv('MYSQLPASSWORD') ?: '';

// Para desarrollo local
if (empty($host) || $host === 'localhost') {
    $host = 'localhost';
    $username = 'root';
    $password = '';
    $dbname = 'evento_db';
}

define('DB_HOST', $host);
define('DB_PORT', $port);
define('DB_NAME', $dbname);
define('DB_USER', $username);
define('DB_PASSWORD', $password);

// Configuración de la aplicación
define('SITE_NAME', 'Registro de Evento');
define('FOLIO_PREFIX', 'EVT-');
?>