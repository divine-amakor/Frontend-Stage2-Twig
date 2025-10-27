<?php
require_once 'vendor/autoload.php';

use Twig\Environment;
use Twig\Loader\FilesystemLoader;

session_start();

// Initialize users file
if (!file_exists('users.json')) {
    file_put_contents('users.json', json_encode(['admin@test.com' => 'password']));
}

// Initialize Twig
$loader = new FilesystemLoader('templates');
$twig = new Environment($loader, ['cache' => false]);

// Simple routing
$request_uri = $_SERVER['REQUEST_URI'];
$path = parse_url($request_uri, PHP_URL_PATH);

// Handle authentication
function isAuthenticated() {
    return isset($_SESSION['user']) && isset($_SESSION['user']['token']);
}

function requireAuth() {
    if (!isAuthenticated()) {
        header('Location: /auth/login');
        exit;
    }
}

// Routes
switch ($path) {
    case '/':
        echo $twig->render('landing.twig');
        break;
        
    case '/auth/login':
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $email = $_POST['email'] ?? '';
            $password = $_POST['password'] ?? '';
            
            $users = json_decode(file_get_contents('users.json'), true);
            if (isset($users[$email]) && $users[$email] === $password) {
                $token = 'ticketapp_token_' . time();
                $_SESSION['user'] = ['email' => $email, 'token' => $token];
                echo $twig->render('login.twig', [
                    'success' => true,
                    'token' => $token,
                    'redirect' => '/dashboard'
                ]);
            } else {
                echo $twig->render('login.twig', ['error' => 'Invalid credentials']);
            }
        } else {
            echo $twig->render('login.twig');
        }
        break;
        
    case '/auth/signup':
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $email = $_POST['email'] ?? '';
            $password = $_POST['password'] ?? '';
            
            $users = json_decode(file_get_contents('users.json'), true);
            $users[$email] = $password;
            file_put_contents('users.json', json_encode($users));
            
            $token = 'ticketapp_token_' . time();
            $_SESSION['user'] = ['email' => $email, 'token' => $token];
            echo $twig->render('signup.twig', [
                'success' => true,
                'token' => $token,
                'redirect' => '/dashboard'
            ]);
        } else {
            echo $twig->render('signup.twig');
        }
        break;
        
    case '/dashboard':
        requireAuth();
        $userEmail = $_SESSION['user']['email'];
        $tickets = $_SESSION['tickets'][$userEmail] ?? [];
        $stats = [
            'total' => count($tickets),
            'open' => count(array_filter($tickets, fn($t) => $t['status'] === 'open')),
            'resolved' => count(array_filter($tickets, fn($t) => $t['status'] === 'closed'))
        ];
        echo $twig->render('dashboard.twig', ['stats' => $stats]);
        break;
        
    case '/tickets':
        requireAuth();
        $userEmail = $_SESSION['user']['email'];
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $data = $_POST;
            $tickets = $_SESSION['tickets'][$userEmail] ?? [];
            
            // Validation
            $errors = [];
            if (empty(trim($data['title'] ?? ''))) {
                $errors[] = 'Title is required';
            }
            if (!in_array($data['status'] ?? '', ['open', 'in_progress', 'closed'])) {
                $errors[] = 'Invalid status selected';
            }
            
            if (empty($errors)) {
                $ticket = [
                    'id' => uniqid(),
                    'title' => trim($data['title']),
                    'description' => trim($data['description'] ?? ''),
                    'status' => $data['status'],
                    'created_at' => date('Y-m-d H:i:s'),
                    'user' => $userEmail
                ];
                
                $tickets[] = $ticket;
                $_SESSION['tickets'][$userEmail] = $tickets;
                
                echo $twig->render('tickets.twig', [
                    'tickets' => $tickets,
                    'success' => 'Ticket created successfully'
                ]);
            } else {
                echo $twig->render('tickets.twig', [
                    'tickets' => $tickets,
                    'errors' => $errors,
                    'form_data' => $data
                ]);
            }
        } else {
            $tickets = $_SESSION['tickets'][$userEmail] ?? [];
            echo $twig->render('tickets.twig', ['tickets' => $tickets]);
        }
        break;
        
    case (preg_match('/^\/tickets\/([^\/]+)\/edit$/', $path, $matches) ? true : false):
        requireAuth();
        $id = $matches[1];
        $userEmail = $_SESSION['user']['email'];
        $tickets = $_SESSION['tickets'][$userEmail] ?? [];
        $ticket = array_filter($tickets, fn($t) => $t['id'] === $id);
        $ticket = reset($ticket);
        
        if (!$ticket) {
            header('Location: /tickets');
            exit;
        }
        
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $data = $_POST;
            
            // Validation
            $errors = [];
            if (empty(trim($data['title'] ?? ''))) {
                $errors[] = 'Title is required';
            }
            if (!in_array($data['status'] ?? '', ['open', 'in_progress', 'closed'])) {
                $errors[] = 'Invalid status selected';
            }
            
            if (empty($errors)) {
                // Update ticket
                foreach ($tickets as &$t) {
                    if ($t['id'] === $id) {
                        $t['title'] = trim($data['title']);
                        $t['description'] = trim($data['description'] ?? '');
                        $t['status'] = $data['status'];
                        $t['updated_at'] = date('Y-m-d H:i:s');
                        break;
                    }
                }
                
                $_SESSION['tickets'][$userEmail] = $tickets;
                
                echo $twig->render('tickets.twig', [
                    'tickets' => $tickets,
                    'success' => 'Ticket updated successfully'
                ]);
            } else {
                echo $twig->render('edit-ticket.twig', [
                    'ticket' => array_merge($ticket, $data),
                    'errors' => $errors
                ]);
            }
        } else {
            echo $twig->render('edit-ticket.twig', ['ticket' => $ticket]);
        }
        break;
        
    case (preg_match('/^\/tickets\/([^\/]+)\/delete$/', $path, $matches) ? true : false):
        requireAuth();
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $id = $matches[1];
            $userEmail = $_SESSION['user']['email'];
            $tickets = $_SESSION['tickets'][$userEmail] ?? [];
            $_SESSION['tickets'][$userEmail] = array_values(array_filter($tickets, fn($t) => $t['id'] !== $id));
            
            echo $twig->render('tickets.twig', [
                'tickets' => $_SESSION['tickets'][$userEmail],
                'success' => 'Ticket deleted successfully'
            ]);
        }
        break;
        
    case '/auth/logout':
        session_destroy();
        header('Location: /');
        exit;
        
    default:
        http_response_code(404);
        echo $twig->render('landing.twig');
        break;
}