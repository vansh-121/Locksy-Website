/**
 * Registry of built-in campaigns, used by both the admin panel and the CLI.
 * Add new campaign files here. Campaigns written in the admin panel are
 * stored in Upstash instead (lib/email/store.mjs).
 */
import welcome from "./welcome.mjs"
import whatsNew375 from "./whats-new-3-7-5.mjs"
import proTips from "./pro-tips.mjs"
import teamsBusiness from "./teams-business.mjs"

export const BUILT_IN_CAMPAIGNS = [welcome, whatsNew375, proTips, teamsBusiness]
