# MoreAccounts

Raises Discord's hard limit of 5 logged-in accounts in the account switcher.

## What Discord does

Two places enforce the limit, both purely client-side:

1. `MultiAccountStore` — on every `CONNECTION_OPEN` it runs
   `users.length > 5 && users.splice(5).forEach(removeToken)`, i.e. it silently
   drops (and deletes the stored token of) every account past the 5th.
2. The **Switch Accounts** modal — its "Add Account" button checks
   `multiAccountUsers.length >= 5` and shows an error banner instead of opening
   the login flow.

## What the plugin does

Both `5`s are patched to `$self.maxAccounts`, which comes from the plugin
setting (default `20`). The error banner text is patched too, so it reports the
configured number rather than 5.

## Settings

| Setting | Default | Description |
| --- | --- | --- |
| `maxAccounts` | `20` | How many accounts you can be logged into at once |

## Notes

- Tokens for every account are kept in local storage, same as vanilla — more
  accounts just means more stored tokens.
- Lowering the setting below your current account count will make Discord trim
  the extras (and log them out) on the next connect, exactly like vanilla does
  at 5.
