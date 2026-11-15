# Tools

What an assistant connected to AkOOre can call. Every tool also takes the required `website`
argument ([getting-started.md](getting-started.md#the-website-argument)); it is left out of
the tables below.

Your assistant chooses the tools itself from your question — you do not need to name them.
The list here is for curious readers and for developers calling AkOOre from their own code.

The live list, with each tool's exact input schema, is what the service answers to
`tools/list` ([examples/curl](../examples/curl)). A tool appears only when it has something
to read: the Google Ads tools, for example, are absent while no Google Ads account is linked.

Several tools work in **two steps**: called with no argument they answer with a catalogue
(the sections of a report, the tables you can read, the dates of the snapshots), and the
second call opens one entry. That is deliberate — the assistant never has to guess a name.

## Your reports

| Tool | Use it for |
|---|---|
| `get_report_section` | Any section of a scored report — SEO, competitors, keyword strategy, Google Ads plan, Google Ads account, crawler access, URL structure, search audit, internal linking — with each check's status, result and advice |
| `get_report_page` | The report pages without scored sections: the overview audit, the KPI report, the Google Analytics audit, the Merchant feed, the backlink opportunities, and every split page |
| `get_report_history` | The dated snapshots of a report, to compare two dates check by check |
| `get_progress_summary` | "Are we improving?" — what moved between the two latest snapshots |
| `get_action_plan` | "What should I do next?" — a report's recommendations in priority order, without what you already marked done or dismissed |
| `list_action_plan_status` | What you already did or dismissed, across every report |
| `get_action_todos` | The to-do list you keep in AkOOre |
| `get_page_seo_report` | One page's report and its score history |
| `diagnose_page` | One page's failing checks with ready-to-paste fixes |
| `get_quick_wins` | The cheapest traffic available, ranked by monthly value |
| `get_next_content_topics` | What to write or update next, and the page plan |
| `compare_with_competitor` | One competitor end to end: shared searches, authority, AI citations, ads |
| `get_head_to_head_fights` | The searches you share with a competitor and lose, closest fights first |
| `get_ai_visibility` | How AI assistants answer your market's questions, and who they cite instead of you |
| `get_ads_launch_plan` | Is the drafted Google Ads campaign ready, what it costs, when demand peaks |
| `get_ads_money_leaks` | Spend that converted nothing, searches to block, bids under the first-page estimate |
| `get_ad_copy_guidance` | What every competitor's ads say, and the angles nobody claims |
| `get_competitor_ad_intel` | Who bids against you, on what, and on your brand |
| `google_ads_account_report` | The review of the campaigns running in your linked Google Ads account |

## Your connected Google data

| Tool | Use it for |
|---|---|
| `google_platform` | **Search Console** (queries, pages, countries, devices, dates), **Analytics** (channels, landing pages, key events, countries, devices, daily) and your **Google Ads** account (campaigns, ad groups, ads, keywords, negatives, search terms, setup, conversions). Called with no argument, it says which of the three are connected for this website and what each can show |

Search Console and Analytics are matched to the website's own domain, so a Google account
holding several sites still answers for the right one.

## All the data AkOOre stores for your website

| Tool | Use it for |
|---|---|
| `get_website_data` | Any stored table of the website by name — pages, keywords, competitors, backlinks, internal links, AI answers, collection history and more — with filters, sorting and column choice. Called with no argument, it lists every table with its row count |
| `get_data_table` | The computed tables behind the reports: the keyword strategy, the Google Ads plan, the Google Ads account review |
| `get_page_content` | A page's title, description, headings and main text |
| `get_position_distribution` | How many keywords rank in each Google position band |
| `get_competitor_profile` | The written profile of one competitor |
| `get_positioning_gap_analysis` | The positioning angle nobody in your market claims |
| `list_backlinks_summary` | Your strongest referring domains, and the ones worth reviewing |
| `list_internal_links` | Your most-linked pages, or both directions for one page |
| `list_ai_questions_answers` | What AI assistants answered to your market's questions, and whom they cited |
| `list_articles` | Search AkOOre's published articles |

## Beyond your data

| Tool | Use it for |
|---|---|
| `search_web` | Search the web in your market's country and language, then read one result |
| `search_sections_semantically` | AkOOre's own guides and F.A.Q., searched by meaning |

## Coming next

| Tool | Use it for |
|---|---|
| `manage_websites` | List the websites of your account; add a website (with a price preview first) or remove one you own. Needs an account token |

## Limits

- Answers are capped at 25,000 characters; table readers cap their rows and say when a list
  was cut.
- `search_web`: one search and one page read per call.
- Nothing in this list changes your Google Ads account. Campaign changes stay in the AkBot
  chat on akoore.com, where each change is previewed and confirmed.
