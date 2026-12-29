import { expect, type APIRequestContext, type APIResponse } from '@playwright/test';
import type { CustomerDetails } from '../data/customer';
import type { Payee } from '../data/payee';

export interface Account {
  id: number;
  customerId: number;
  type: 'CHECKING' | 'SAVINGS' | 'LOAN';
  balance: number;
}

export interface Transaction {
  id: number;
  accountId: number;
  type: 'Credit' | 'Debit';
  date: number;
  amount: number;
  description: string;
}

// Without this header ParaBank answers in XML.
const headers = { Accept: 'application/json' };

/**
 * Small wrapper around ParaBank's REST API.
 *
 * Methods that move money return the raw response, so a test can check a refusal.
 * Methods that read data check for success and return the data.
 */
export class ParaBankApi {
  constructor(private readonly request: APIRequestContext) {}

  /** Sign-up has no REST endpoint, so this sends the same form as the web page. */
  async register(details: CustomerDetails): Promise<void> {
    await this.request.get('register.htm');
    const response = await this.request.post('register.htm', {
      form: {
        'customer.firstName': details.firstName,
        'customer.lastName': details.lastName,
        'customer.address.street': details.street,
        'customer.address.city': details.city,
        'customer.address.state': details.state,
        'customer.address.zipCode': details.zipCode,
        'customer.phoneNumber': details.phoneNumber,
        'customer.ssn': details.ssn,
        'customer.username': details.username,
        'customer.password': details.password,
        repeatedPassword: details.password,
      },
    });
    expect(await response.text(), 'sign-up should succeed').toContain('created successfully');
  }

  login(username: string, password: string): Promise<APIResponse> {
    return this.get(`login/${encodeURIComponent(username)}/${encodeURIComponent(password)}`);
  }

  customer(customerId: number): Promise<APIResponse> {
    return this.get(`customers/${customerId}`);
  }

  account(accountId: number): Promise<APIResponse> {
    return this.get(`accounts/${accountId}`);
  }

  accountsResponse(customerId: number): Promise<APIResponse> {
    return this.get(`customers/${customerId}/accounts`);
  }

  async accounts(customerId: number): Promise<Account[]> {
    return this.json(await this.accountsResponse(customerId));
  }

  /** Balance in whole cents, which avoids decimal rounding surprises in comparisons. */
  async balanceInCents(accountId: number): Promise<number> {
    const account = await this.json<Account>(await this.account(accountId));
    return Math.round(account.balance * 100);
  }

  async transactions(accountId: number): Promise<Transaction[]> {
    return this.json(await this.get(`accounts/${accountId}/transactions`));
  }

  openAccount(customerId: number, type: 'CHECKING' | 'SAVINGS', fromAccountId: number): Promise<APIResponse> {
    const newAccountType = type === 'CHECKING' ? 0 : 1;
    return this.post('createAccount', { customerId, newAccountType, fromAccountId });
  }

  transfer(fromAccountId: number, toAccountId: number, amount: string): Promise<APIResponse> {
    return this.post('transfer', { fromAccountId, toAccountId, amount });
  }

  payBill(accountId: number, amount: string, payee: Payee): Promise<APIResponse> {
    return this.post('billpay', { accountId, amount }, payee);
  }

  deposit(accountId: number, amount: string): Promise<APIResponse> {
    return this.post('deposit', { accountId, amount });
  }

  withdraw(accountId: number, amount: string): Promise<APIResponse> {
    return this.post('withdraw', { accountId, amount });
  }

  async json<T>(response: APIResponse): Promise<T> {
    expect(response.status(), response.url()).toBe(200);
    return response.json();
  }

  private get(path: string): Promise<APIResponse> {
    return this.request.get(`services/bank/${path}`, { headers });
  }

  private post(path: string, params: Record<string, string | number>, data?: object): Promise<APIResponse> {
    return this.request.post(`services/bank/${path}`, { headers, params, data });
  }
}
