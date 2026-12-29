# Manual test cases

Each case starts with a new fictional customer unless it says otherwise. That
customer has one checking account holding $515.50. For transfers, first open a
savings account, which leaves $415.50 in checking and $100.00 in savings.

**Type:** P = positive, N = negative, B = boundary.

**Seen on 28 December 2026:** "As expected" means the app matched. "Differs"
links to an [observation](observations.md). The expected results are our own
assumptions, because ParaBank has no published requirements.

Every case here is automated. The ID is at the start of the test title.

## Create a customer

| ID | Type | Do this | Expected | Seen |
| --- | --- | --- | --- | --- |
| REG-01 | P | Fill in every field and register | Welcome message, logged in, one checking account with $515.50 | As expected |
| REG-02 | N | Submit an empty form | A message beside each required field | As expected (phone is not required) |
| REG-03 | N | Enter two different passwords | "Passwords did not match." | As expected |
| REG-04 | N | Reuse an existing username | "This username already exists." | As expected |
| REG-05 | B | Username of 20 characters | Accepted | As expected |
| REG-06 | B | Username of 21 characters | A message about the length | Differs: [OBS-05](observations.md#obs-05) |
| REG-07 | B | First name of 30 characters | Accepted | As expected |
| REG-08 | B | First name of 31 characters | A message about the length | Differs: [OBS-05](observations.md#obs-05) |
| REG-09 | N | First name made of spaces only | Refused | Differs: [OBS-08](observations.md#obs-08) |
| REG-10 | B | Password of 1 character | Refused as too short | Differs: [OBS-08](observations.md#obs-08) |

## Log in and log out

| ID | Type | Do this | Expected | Seen |
| --- | --- | --- | --- | --- |
| LOG-01 | P | Log in with the right details | Accounts Overview opens | As expected |
| LOG-02 | N | Right username, wrong password | "could not be verified" message | As expected |
| LOG-03 | N | Unknown username | The same message as LOG-02, so it reveals nothing | As expected |
| LOG-04 | N | Leave both fields empty | "Please enter a username and password." | As expected |
| LOG-05 | N | Password in the wrong letter case | Refused | As expected |
| LOG-06 | N | Enter `' OR '1'='1` in both fields | Refused | As expected |
| LOG-07 | P | Log out, then open the transfer page by its address | No account data is shown | As expected |
| LOG-08 | N | Open the overview page without logging in | Sent to log in | Differs: [OBS-07](observations.md#obs-07) |

## Accounts overview and new accounts

| ID | Type | Do this | Expected | Seen |
| --- | --- | --- | --- | --- |
| ACC-01 | P | Open the overview with two accounts | Both balances shown, and the total is their sum | As expected |
| ACC-02 | P | Open a savings account | New account holds $100.00, checking drops by $100.00 | As expected |
| ACC-03 | N | Open accounts until the source holds under $100.00, then open one more (tried through the API) | Refused | Differs: [OBS-01](observations.md#obs-01) |

## Transfer funds

| ID | Type | Do this | Expected | Seen |
| --- | --- | --- | --- | --- |
| TRF-01 | P | Transfer $25.50 from checking to savings | Confirmation, balances of $390.00 and $125.50 | As expected |
| TRF-02 | B | Transfer $0.01 | Accepted, both balances change by one cent | As expected |
| TRF-03 | B | Transfer $0 | Refused | Differs: [OBS-04](observations.md#obs-04) |
| TRF-04 | N | Transfer -$10 | Refused | Differs: [OBS-02](observations.md#obs-02) |
| TRF-05 | N | Transfer more than the balance | Refused | Differs: [OBS-01](observations.md#obs-01) |
| TRF-06 | B | Transfer $0.001 | Refused, balances still load | Differs: [OBS-03](observations.md#obs-03) |
| TRF-07 | N | Leave the amount empty | A message beside the field, no money moves | Differs: [OBS-06](observations.md#obs-06) (no money moved) |
| TRF-08 | N | Enter `abc` as the amount | A message beside the field, no money moves | Differs: [OBS-06](observations.md#obs-06) (no money moved) |
| TRF-09 | N | Transfer to an unknown account (API) | Refused, no money moves | As expected |
| TRF-10 | B | Transfer the whole balance (API) | Accepted, checking shows $0.00 | As expected |
| TRF-11 | P | Transfer, then read both accounts' transactions (API) | A debit in one and a matching credit in the other | As expected |

## Bill payment

| ID | Type | Do this | Expected | Seen |
| --- | --- | --- | --- | --- |
| BIL-01 | P | Pay $40.25 to a fictional company | Confirmation, balance of $475.25 | As expected |
| BIL-02 | N | Submit an empty form | A message beside each required field | As expected |
| BIL-03 | N | Enter two different payee account numbers | "The account numbers do not match." and no payment | As expected |
| BIL-04 | N | Enter `abc` as the amount | "Please enter a valid amount." and no payment | As expected |
| BIL-05 | N | Enter `12abc` as the amount | A message beside the field | Differs: [OBS-06](observations.md#obs-06) |
| BIL-06 | B | Pay $0 | Refused | Differs: [OBS-04](observations.md#obs-04) |
| BIL-07 | N | Pay -$5 | Refused | Differs: [OBS-02](observations.md#obs-02) |
| BIL-08 | N | Pay more than the balance | Refused | Differs: [OBS-01](observations.md#obs-01) |

## Transaction history and search

For these, add a $33.33 deposit and an $11.11 withdrawal through the API first.

| ID | Type | Do this | Expected | Seen |
| --- | --- | --- | --- | --- |
| HIS-01 | P | Open the account's activity | Both entries, in the correct credit and debit columns | As expected |
| HIS-02 | P | Open one transaction | Its ID, date, description, type and amount | As expected |
| HIS-03 | P | Search by transaction ID | Only that transaction | As expected |
| HIS-04 | P | Search by today's date | Both entries | As expected |
| HIS-05 | B | Search a date range that starts and ends today | Both entries | As expected |
| HIS-06 | P | Search for $33.33 | Only the deposit | As expected |
| HIS-07 | N | Search for an amount or ID that does not exist | Empty results | As expected |
| HIS-08 | N | Enter a date as `2026-12-28` | "Invalid date format" | As expected |
| HIS-09 | N | Search by amount with the field empty | "Invalid amount" | As expected |
| HIS-10 | P | Filter activity by month and by type | Only matching entries | As expected |

## Customers and accounts through the API

These cases, TRF-10 and TRF-11 were added with the automated tests on 29 December 2026.

| ID | Type | Do this | Expected | Seen |
| --- | --- | --- | --- | --- |
| API-01 | P | Log in with the right details | The matching customer | As expected |
| API-02 | N | Log in with a wrong password | Refused with a clear message | As expected |
| API-03 | P | List a new customer's accounts | One checking account with $515.50 | As expected |
| API-04 | N | Read an unknown account | Refused with a clear message | As expected |
| API-05 | N | Read customer details without logging in | Refused | Differs: [OBS-09](observations.md#obs-09) |
