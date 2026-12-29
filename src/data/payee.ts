export interface Payee {
  name: string;
  address: { street: string; city: string; state: string; zipCode: string };
  phoneNumber: string;
  accountNumber: string;
}

/** An obviously fictional company to pay. */
export function buildPayee(overrides: Partial<Payee> = {}): Payee {
  return {
    name: 'Fictional Power Co',
    address: { street: '2 Example St', city: 'Faketown', state: 'CA', zipCode: '00000' },
    phoneNumber: '555-0101',
    accountNumber: '12345',
    ...overrides,
  };
}
