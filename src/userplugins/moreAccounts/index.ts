/*
 * Vencord, a modification for Discord's desktop app
 * Copyright (c) 2026 Vendicated and contributors
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program.  If not, see <https://www.gnu.org/licenses/>.
*/

import { definePluginSettings } from "@api/Settings";
import definePlugin, { OptionType } from "@utils/types";

const settings = definePluginSettings({
    maxAccounts: {
        type: OptionType.NUMBER,
        description: "Maximum amount of accounts you can be logged into at once (Discord's default is 5)",
        default: 20,
        isValid: (value: number) =>
            Number.isInteger(Number(value)) && Number(value) >= 1 || "Must be a whole number of at least 1"
    }
});

export default definePlugin({
    name: "MoreAccounts",
    description: "Raises Discord's 5 account limit in the account switcher",
    authors: [{ name: "mirusu400", id: 0n }],
    tags: ["Utility"],
    searchTerms: ["multi account", "account switcher", "5 account limit", "add account"],
    settings,

    get maxAccounts() {
        return Math.max(1, Math.trunc(Number(settings.store.maxAccounts) || 5));
    },

    patches: [
        // MultiAccountStore drops (and logs out) every account past index 5 on CONNECTION_OPEN
        {
            find: 'displayName="MultiAccountStore"',
            replacement: {
                match: /\.length>5&&(\i)\.splice\(5\)/,
                replace: ".length>$self.maxAccounts&&$1.splice($self.maxAccounts)"
            }
        },
        // "Switch Accounts" modal refuses to open the login flow once 5 accounts are stored
        {
            // the bare enum name also lives in the analytics constants module, so qualify it
            find: "ImpressionNames.MULTI_ACCOUNT_SWITCH_LANDING",
            replacement: [
                {
                    // onClick of the "Add Account" button: length >= 5 ? showError() : openLogin()
                    match: /(\i)\.length>=5\?/,
                    replace: "$1.length>=$self.maxAccounts?"
                },
                {
                    // effect that hides the error banner once you are back under the limit
                    match: /(\i)\.length<5&&/,
                    replace: "$1.length<$self.maxAccounts&&"
                },
                {
                    // banner text: "You can only be logged into {maxNumAccounts} accounts at a time"
                    match: /maxNumAccounts:5\b/,
                    replace: "maxNumAccounts:$self.maxAccounts",
                    noWarn: true
                }
            ]
        }
    ]
});
