import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, waitFor } from 'storybook/test';
import { Alert, Button, ButtonGroup, Checkbox, Form, Radio, RadioGroup, Switch, TextField } from '@med-o/ui';
import { interactionTest } from '../../../../packages/ui/src/story-helpers';

/**
 * A complete form built only from system components.
 * Validation runs on submit (Form, built on React Aria): try sending it empty.
 */
const meta = {
  title: 'Tests/Patterns/Form',
  // The name of its screenshots.
  id: 'usage-form',
  // locale-de: also tested in German (Vitest project “storybook-de”).
  tags: ['!dev', 'autodocs', 'locale-de'],
  parameters: {
    layout: 'padded',
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** Sent: a confirmation in place of the form that says what happens next – and a way to send another one. */
function ContactFormExample() {
  const [sent, setSent] = useState(false);
  if (sent) {
    return (
      <Alert
        tone="success"
        title="Message sent"
        announce
        actions={
          <Button variant="secondary" onPress={() => setSent(false)}>
            Send another message
          </Button>
        }
      >
        Thank you. We answer within two working days.
      </Alert>
    );
  }
  return (
    // Form validates and saves; the classes of Stack give it the spacing rule fields.
    <Form onSave={() => setSent(true)} className="medo-stack medo-gap-fields" style={{ maxInlineSize: 'var(--medo-size-width-2xl)' }}>
      <TextField label="Name" name="name" isRequired autoComplete="name" errorMessage="Enter your name." />
      <TextField
        label="Email"
        name="email"
        type="email"
        isRequired
        autoComplete="email"
        description="We answer within two working days."
        errorMessage="Enter a valid email address, e.g. name@example.com."
      />
      <RadioGroup label="Topic" name="topic" isRequired defaultValue="project">
        <Radio value="project">New project</Radio>
        <Radio value="support">Support</Radio>
        <Radio value="other">Something else</Radio>
      </RadioGroup>
      <TextField label="Message" name="message" multiline isRequired characterLimit={500} errorMessage="Write a message." />
      <Switch name="newsletter" description="One email per month. Unsubscribe anytime.">
        Newsletter
      </Switch>
      <Checkbox name="privacy" isRequired errorMessage="Agree to the privacy policy to send the message.">
        I agree to the privacy policy.
      </Checkbox>
      <ButtonGroup context="content">
        <Button type="submit">Send message</Button>
        <Button type="reset" variant="ghost">
          Reset
        </Button>
      </ButtonGroup>
    </Form>
  );
}

export const ContactForm: Story = {
  name: 'Contact form',
  render: () => <ContactFormExample />,
};

export const InteractionTest: Story = {
  ...interactionTest,
  // Checks the English messages word for word – the German run covers the contact form story.
  tags: ['!autodocs', '!locale-de'],
  render: () => <ContactFormExample />,
  // The whole flow: submit with errors → focus on the first → correct → submit → confirmation → start again.
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Send message' }));
    const name = canvas.getByRole('textbox', { name: /Name/ });
    await waitFor(() => expect(name).toHaveFocus());
    await expect(name).toHaveAttribute('aria-invalid', 'true');
    await expect(canvas.getByText('Enter your name.')).toBeInTheDocument();
    await expect(canvas.getByText('Agree to the privacy policy to send the message.')).toBeInTheDocument();
    // A wrong email keeps its own message; what was typed stays.
    await userEvent.type(name, 'Anna Müller');
    await userEvent.type(canvas.getByRole('textbox', { name: /Email/ }), 'anna@');
    await userEvent.click(canvas.getByRole('button', { name: 'Send message' }));
    const email = canvas.getByRole('textbox', { name: /Email/ });
    await waitFor(() => expect(email).toHaveFocus());
    await expect(name).toHaveValue('Anna Müller');
    await expect(canvas.getByText('Enter a valid email address, e.g. name@example.com.')).toBeInTheDocument();
    // Corrected and complete: sent.
    await userEvent.type(email, 'example.com');
    await userEvent.type(canvas.getByRole('textbox', { name: /Message/ }), 'Hello!');
    await userEvent.click(canvas.getByRole('checkbox', { name: /privacy policy/ }));
    await userEvent.click(canvas.getByRole('button', { name: 'Send message' }));
    await expect(await canvas.findByText('Message sent')).toBeInTheDocument();
    // And back to an empty form.
    await userEvent.click(canvas.getByRole('button', { name: 'Send another message' }));
    await expect(canvas.getByRole('textbox', { name: /Name/ })).toHaveValue('');
  },
};
