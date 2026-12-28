# Observations

Behaviour that surprised us while exploring ParaBank on 28 December 2026. Each
was reproduced on a copy running in Docker (the build is named in the
[test strategy](test-strategy.md)).

These are **not confirmed defects**. ParaBank is a demo app made for practising
testing, it has no published requirements, and some of this may be intentional.

Unless stated otherwise, start with a new customer who has a checking account
and a savings account.

## OBS-01

**Money can leave an account that does not have it.** Transfer $999,999 from
checking holding $415.50. The app says "Transfer Complete!" and checking shows
-$999,583.50. Bill payments, API withdrawals and opening a new account
(API) also took a balance below zero.

## OBS-02

**Negative amounts are accepted and move money backwards.** Transfer -$10 from
checking to savings. Checking rises by $10 and savings falls by $10. A bill
payment of -$5 raises the payer's balance by $5.

## OBS-03

**A transfer of less than one cent stops the customer's accounts from loading.**
Transfer $0.001 between the two accounts. The app says "$0.00 has been
transferred". After that, the overview shows "An internal error has occurred"
and the accounts API returns status 500. Seen on two new customers, and the API
error also with $0.005. Another customer's accounts still loaded. The server
log shows `ArithmeticException: Rounding necessary`.

## OBS-04

**Payments of zero are accepted.** A $0 transfer and a $0 bill payment both show
the success page. Balances do not change.

## OBS-05

**Text that is too long gives a misleading message.** Register with a 21-character
username or a 31-character first name. The app says "This username already
exists." although the username is new. The database allows 20 and 30 characters.

## OBS-06

**Some invalid entries give a general error page and not a message beside the
field.** On the transfer page: an empty amount, `abc`, or `10,5`. On the bill
payment page: `12abc` as the amount, or `12a` as the payee account number.

## OBS-07

**Opening the overview while logged out gives an error page.** It returns
status 500 with "An internal error has occurred" and does not ask the visitor
to log in. No customer data is shown.

## OBS-08

**Sign-up accepts very weak entries.** A one-character password and a first name
made only of spaces both create a customer.

## OBS-09

**The REST API does not ask who is calling.** Without logging in, we could read a
customer's details by ID, including the Social Security number field, and
withdraw from an account. A logged-in customer could also transfer money out of
another customer's account. This is a good reason never to expose this app publicly.

## OBS-10

**Simultaneous sign-ups sometimes fail.** With 4 at a time, 3 of 40 failed with
"This username already exists." although every username was new. With 1 or 2 at a
time, none of 40 failed. The server log shows database `serialization failure`
errors during our parallel runs.
