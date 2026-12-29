const address = process.env.BASE_URL ?? 'http://localhost:8080/parabank/';

/** Address of the ParaBank copy under test. Always ends with a slash. */
export const baseURL = address.endsWith('/') ? address : `${address}/`;

// Safety check: this project must never send automated traffic to Parasoft's hosted demo.
if (/(^|\.)parasoft\.com$/i.test(new URL(baseURL).hostname)) {
  throw new Error('BASE_URL points to Parasoft\'s website. Use your own ParaBank container.');
}
