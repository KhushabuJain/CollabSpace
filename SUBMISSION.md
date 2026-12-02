# CollabSpace – Assignment Submission

## Project Links

| Deliverable | Link |
|---|---|
| Live Application | https://collab-space-zeta.vercel.app |
| GitHub Repository | https://github.com/KhushabuJain/CollabSpace |
| Walkthrough Video | https://drive.google.com/file/d/1ZJ3S24pYY4JdYbAAgaCYFQ74TJIc8Iye/view?usp=sharing |
| Setup Instructions | `README.md` |
| Architecture Documentation | `ARCHITECTURE.md` |
| AI Workflow Documentation | `AI_WORKFLOW.md` |

## Demo Accounts

All demo accounts use the password `password123`.

- **Alice Rao:** alice@example.com
- **Bob Mehta:** bob@example.com
- **Carol Iyer:** carol@example.com

## Implementation Status

### Completed and Verified

- Create, rename, edit, and reopen documents.
- Rich-text editing with formatting controls.
- Autosave and persistence across refreshes and server restarts.
- Import `.txt`, `.md`, and `.docx` files.
- Share documents with existing users as Editor or Viewer.
- Enforce viewer and editor permissions.
- Remove and re-share collaborators to change access roles.
- Separate owned and shared documents in the dashboard.
- Input validation, authorization, and error handling.
- Automated tests: 10 passed across 2 test files.
- Production build completed successfully.
- Main document and sharing workflows manually tested in production.

### Not Implemented

- Real-time simultaneous collaboration.
- Comments and version history.
- Document export.
- Self-service registration and password reset.
- Invitations for users without existing accounts.
- Image and file attachments inside documents.

## Local Setup

Refer to `README.md` for prerequisites, installation, environment configuration, and instructions to run the application locally.

## Submission Notes

The application is deployed on Vercel, and the main document editing, persistence, and sharing workflows have been tested in production.

The walkthrough video demonstrates the application's key features and workflow.