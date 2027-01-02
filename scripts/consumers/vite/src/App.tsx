// src/App.tsx
import { Button, Container, Stack, TextField } from '@med-o/ui';

export function App() {
  return (
    <Container as="main" size="prose">
      <Stack as="form" gap="fields" onSubmit={(e) => e.preventDefault()}>
        <h1 className="medo-text-heading-lg">Sign up</h1>
        <TextField
          label="Email"
          type="email"
          isRequired
          errorMessage="Enter a valid email address, e.g. name@example.com."
        />
        <Button type="submit">Create account</Button>
      </Stack>
    </Container>
  );
}
