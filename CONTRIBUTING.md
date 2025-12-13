# Contributing to AeroTrack

Thank you for your interest in contributing to AeroTrack! This document provides guidelines and instructions for contributing to the project.

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- Node.js >= 18.0.0
- pnpm >= 8.0.0

## 🚀 Getting Started

1. Fork the repository
2. Clone your fork:
   ```bash
   git clone https://github.com/YOUR_USERNAME/aerotrack.git
   cd aerotrack
   ```

3. Install dependencies:
   ```bash
   pnpm install
   ```

4. Create a new branch:
   ```bash
   git checkout -b feature/your-feature-name
   ```

## 💻 Development Workflow

### Running the Applications

Run both frontend and backend:
```bash
pnpm run dev
```

Run individually:
```bash
pnpm run dev:frontend
pnpm run dev:backend
```

### Code Quality

Before submitting a PR, ensure your code passes all checks:

```bash
# Lint all code
pnpm run lint

# Fix linting issues
pnpm run lint:fix

# Format all code
pnpm run format

# Check formatting
pnpm run format:check

# Run tests
pnpm run test
```

### Building

Test that your changes build successfully:

```bash
pnpm run build
```

## 📝 Code Style Guidelines

### General

- Use TypeScript for all new code
- Follow the existing code style
- Use meaningful variable and function names
- Add comments for complex logic
- Keep functions small and focused

### Frontend

- Use functional components with hooks
- Follow React best practices
- Use Tailwind CSS utility classes
- Keep components reusable
- Use absolute imports with path aliases

### Backend

- Use async/await for asynchronous code
- Handle errors properly
- Use middleware for cross-cutting concerns
- Validate input with Zod schemas
- Follow RESTful API conventions

## 🧪 Testing

- Write tests for new features
- Update tests when modifying existing code
- Ensure all tests pass before submitting PR

```bash
pnpm run test
```

## 📤 Submitting Changes

1. Commit your changes:
   ```bash
   git add .
   git commit -m "feat: add new feature"
   ```

2. Use conventional commit messages:
   - `feat:` - New feature
   - `fix:` - Bug fix
   - `docs:` - Documentation changes
   - `style:` - Code style changes (formatting, etc.)
   - `refactor:` - Code refactoring
   - `test:` - Adding or updating tests
   - `chore:` - Maintenance tasks

3. Push to your fork:
   ```bash
   git push origin feature/your-feature-name
   ```

4. Open a Pull Request on GitHub

## 🔍 Pull Request Guidelines

- Provide a clear description of the changes
- Reference any related issues
- Ensure all CI checks pass
- Request review from maintainers
- Address review feedback promptly

## 🐛 Reporting Issues

When reporting issues, please include:

- Clear description of the problem
- Steps to reproduce
- Expected vs actual behavior
- Environment details (OS, Node version, etc.)
- Screenshots (if applicable)

## 💬 Getting Help

If you need help:

- Check existing issues and discussions
- Open a new discussion for questions
- Reach out to maintainers

## 📄 License

By contributing to AeroTrack, you agree that your contributions will be licensed under the MIT License.
