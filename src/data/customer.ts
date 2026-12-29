import { randomBytes } from 'node:crypto';

export interface CustomerDetails {
  firstName: string;
  lastName: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  phoneNumber: string;
  ssn: string;
  username: string;
  password: string;
}

/** A username nobody has used yet. It is 14 characters, and ParaBank allows up to 20. */
export function uniqueUsername(): string {
  return `qa${randomBytes(6).toString('hex')}`;
}

/** An obviously fictional customer. Pass only the fields a test cares about. */
export function buildCustomer(overrides: Partial<CustomerDetails> = {}): CustomerDetails {
  return {
    firstName: 'Testa',
    lastName: 'Sample',
    street: '1 Example St',
    city: 'Faketown',
    state: 'CA',
    zipCode: '00000',
    phoneNumber: '555-0100',
    ssn: '000-00-0000',
    username: uniqueUsername(),
    password: 'Demo-pass1',
    ...overrides,
  };
}
