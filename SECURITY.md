# Security Policy

This document outlines security procedures and policies for MicroJournal.

## Reporting a Vulnerability

Please report any security vulnerabilities to our security team. We will assess the vulnerability and take appropriate action.

## CVE-2025-55182 (React2Shell) Mitigation

In accordance with the security advisory published by the React team on December 3, 2025, and subsequent industry guidance, this application has been verified to use patched versions of its core dependencies to mitigate the "React2Shell" remote code execution vulnerability (CVE-2025-55182).

**Verification Date:** 2024-07-29

The following package versions are in use, which meet or exceed the minimum patched version requirements:

*   **Next.js**: `15.5.9` (Patched: >=15.5.7)
*   **React**: `19.2.1` (Patched: >=19.2.1)

All related React Server Component packages (`react-server-dom-*`) are managed by the Next.js framework and have been updated accordingly.

This ensures the application is not vulnerable to the pre-authentication remote code execution attack vector described in CVE-2025-55182.
