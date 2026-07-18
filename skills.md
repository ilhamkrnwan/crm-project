# CoreStack Agent Skills

This document tracks the agent skills configured for this workspace to guide AI coders on best practices, APIs, and frameworks used in the **CoreStack** project.

---

## 🛠️ Installed Skills

The following skills are installed in this workspace under `.\.agents\skills\`:

| Skill Name | Source URL | Purpose |
| :--- | :--- | :--- |
| **caveman** | `https://github.com/juliusbrussee/caveman` | Ultra-compressed, token-efficient communication mode. |
| **elysiajs** | `https://github.com/elysiajs/skills` | ElysiaJS backend high-performance and type-safe routing standards. |
| **next-best-practices** | `https://github.com/laguagu/claude-code-nextjs-skills` | React Server Components (RSC) patterns, Next.js caching, state sync, and SEO best practices. |
| **drizzle-best-practices** | `https://github.com/honra-io/drizzle-best-practices` | Setting up schemas, migrations, relations, and selecting drivers for Postgres in server/edge contexts. |
| **postgres-best-practices** | `https://github.com/neondatabase/postgres-skills` | Best practices for database schema design, indexing, query planning, and optimization. |
| **better-auth-best-practices** | `https://github.com/better-auth/skills` | Standard Better Auth API implementations, configuration, and driver integration. |
| **create-auth** | `https://github.com/better-auth/skills` | Scaffolding and starting custom Better Auth endpoints and adapters. |
| **better-auth-security-best-practices** | `https://github.com/better-auth/skills` | CSRF protection, secure cookie usage, and session hijacking mitigation in Better Auth. |
| **email-and-password-best-practices** | `https://github.com/better-auth/skills` | Implementing standard credential-based authentication securely. |
| **organization-best-practices** | `https://github.com/better-auth/skills` | Managing multi-tenancy, dynamic organization limits, and workspace memberships. |
| **two-factor-authentication-best-practices** | `https://github.com/better-auth/skills` | Multi-factor flow setup (TOTP, backup codes, security keys) with Better Auth. |

---

## 🚀 How to Add More Skills

To add more skills to the workspace, use the CLI command:
```bash
bunx skills add <repository-url> --skill <skill-name> --agent '*' -y
```
