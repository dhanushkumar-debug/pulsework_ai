# PulseWorks AI

A responsive PulseWorks AI landing page with matching login and registration screens, built with React, Tailwind CSS, and reusable shadcn-style UI primitives.

The **Create task** link opens a React Hook Form task form. Submitting a completed form logs its title, description, assignee, priority, due date, and status in the browser console.

## Run locally

```sh
npm install
npm run dev
```

Use **Create task** to open the task form, or **Log in** and **Register** to open the account screens. The account forms provide client-side validation and interface feedback; connect an authentication provider to enable account creation and sign-in.

## Production checks

```sh
npm run build
npm run lint
```
