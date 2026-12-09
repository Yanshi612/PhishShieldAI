import type { ScanMode } from '../types/scanner';

export interface SamplePreset {
  label: string;
  content: string;
  description: string;
}

export const SAMPLE_INPUTS: Record<ScanMode, Record<'safe' | 'phishing', SamplePreset>> = {
  url: {
    safe: {
      label: 'Load Safe URL',
      content: 'https://github.com/Yanshi612/PhishShieldAI',
      description: 'Trusted HTTPS repository domain',
    },
    phishing: {
      label: 'Load Phishing URL',
      content: 'http://secure-login-update.xyz/@fake-rnicrosoft-verify-account-session',
      description: 'HTTP scheme, obfuscated @ token, urgent keywords & typosquatting',
    },
  },
  text: {
    safe: {
      label: 'Load Safe Message',
      content: 'Hi team, the weekly architecture sync is scheduled for Thursday at 10:00 AM UTC. Agenda notes are in the shared workspace.',
      description: 'Benign team communication without urgent credential traps',
    },
    phishing: {
      label: 'Load Phishing Message',
      content: 'URGENT: Your secure bank login needs an update immediately. Verify your account at http://secure-login-update.xyz/@fake',
      description: 'Social-engineering urgency lure with malicious verification URL',
    },
  },
};
