<?php
/*
 * Citseo Consulting — contact form handler
 * ------------------------------------------------------------------
 * LAUNCH-PHASE STEP (required before go-live):
 *   mail() below is a placeholder transport. Before go-live, switch
 *   to authenticated SMTP via Microsoft 365 (e.g. PHPMailer with
 *   SMTP AUTH over TLS on smtp.office365.com:587, using a dedicated
 *   mailbox / app credential held in server-side config, NOT in this
 *   file in version control). Then send a test enquiry from the live
 *   form and verify delivery to info@citseoconsulting.com, including
 *   Reply-To behaviour, spam-folder placement and DKIM/SPF alignment.
 * ------------------------------------------------------------------
 */
declare(strict_types=1);

const TO_EMAIL   = 'info@citseoconsulting.com';
const FROM_EMAIL = 'webmaster@citseoconsulting.com';
const FROM_NAME  = 'Citseo Website';
const REDIRECT_OK    = '/contact/?sent=1';
const REDIRECT_ERROR = '/contact/?error=1';

function redirect(string $url): void { header('Location: ' . $url, true, 303); exit; }

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { redirect(REDIRECT_ERROR); }

// Honeypot: bots fill the hidden "website" field; humans leave it empty.
if (!empty($_POST['website'] ?? '')) { redirect(REDIRECT_OK); } // silently accept

$name    = trim((string)($_POST['name'] ?? ''));
$email   = trim((string)($_POST['email'] ?? ''));
$org     = trim((string)($_POST['organization'] ?? ''));
$type    = trim((string)($_POST['enquiry_type'] ?? ''));
$message = trim((string)($_POST['message'] ?? ''));

$allowedTypes = ['Feedback','General Enquiry','Request for Information on our Services','Request for Proposal','Career'];
$valid = $name !== '' && $message !== ''
    && filter_var($email, FILTER_VALIDATE_EMAIL)
    && in_array($type, $allowedTypes, true)
    // Block header injection
    && !preg_match('/[\r\n]/', $name)
    && !preg_match('/[\r\n]/', $email);
if (!$valid) { redirect(REDIRECT_ERROR); }

$subject = 'Website enquiry — ' . $type . ' — ' . $name;
$body = "New enquiry from the Citseo Consulting website\n"
      . "------------------------------------------------\n"
      . "Name: {$name}\nEmail: {$email}\nOrganization: " . ($org !== '' ? $org : '—') . "\n"
      . "Enquiry Type: {$type}\n\nMessage:\n{$message}\n";

$headers = implode("\r\n", [
    'From: ' . FROM_NAME . ' <' . FROM_EMAIL . '>',
    'Reply-To: ' . $email,
    'Content-Type: text/plain; charset=UTF-8',
    'X-Mailer: Citseo Website Form',
]);

$sent = @mail(TO_EMAIL, $subject, $body, $headers);
redirect($sent ? REDIRECT_OK : REDIRECT_ERROR);
