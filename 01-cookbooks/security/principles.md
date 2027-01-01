# Security Principles

A summary of [ADR-0013](../../03-architecture-decisions/0013-security-baseline.md) in plain terms.

| Principle | Everyday picture | In the starters |
|---|---|---|
| The server decides | A locked door, not a "staff only" sign | Every private route checks the session |
| Least access | A cleaner's key does not open the safe | Separate database roles; role checks |
| Never keep what you need not | A hotel keeps no copy of your house key | Password hashes and token digests only |
| Slow down guessing | A bank card locks after wrong PINs | Limits per address and per account |
| Reveal nothing extra | The same answer for a wrong name and a wrong password | One sign-in error and equal work |
| Nothing lasts forever | A visitor badge expires | 15-minute access, 30-day maximum |
| Keep a record that cannot be edited | A bank statement, not a pencil note | Append-only audit rows |
| Check before it enters | Screening at the entrance | CI checks dependencies and code |
