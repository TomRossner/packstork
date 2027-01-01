import type { LegalText } from "./types";

/**
 * The original text: change it here first, then in every other language (legal.test.ts checks they match).
 * Keep it in step with the code: what's stored (prisma/schema.prisma), who it's sent to (the services called
 * from src/lib), what's recorded about use (src/lib/events.ts), what deleting removes (src/lib/account-deletion.ts,
 * deleteFiles), and how long backups (deploy/backup.sh) and records (src/lib/record-cleanup.ts) last.
 */
const en: LegalText = {
  updated: "Last updated {date}",
  draft: "Draft for review. The highlighted parts still need to be filled in.",
  missing: { operator: "your name or company", email: "contact email", country: "your country" },
  translationNote: null,
  privacy: {
    title: "Privacy Policy",
    description: "What Packstork stores about you, who else handles it, and how to have it erased.",
    intro:
      "Packstork keeps what you and your group put into it so it can plan your trip. There are no ads and no outside analytics or tracking tools, and we don’t sell your data. We do keep our own simple record of how the app is used, described below.",
    sections: [
      {
        title: "Who is responsible",
        body: [
          "Packstork is run by {operator}, who decides how your data is used (the “controller” in European law). For any question or request about your data, write to {email}.",
        ],
      },
      {
        title: "What we store",
        body: [
          [
            "<b>Your account:</b> name, email address and, if you use one, your password in scrambled (hashed) form. When you sign up, we ask for your birth date to check that you’re old enough. Signing up by email also asks for your gender, phone number, country, city and address.",
            "<b>Optional details:</b> a profile photo, the countries of your passports, your allergies and medical needs, and your PayPal, Bit or PayBox details so friends can pay you back.",
            "<b>Your trips:</b> places, dates, flights, stays, transport, activities, costs, who owes whom and who settles up together, to-dos, packing lists, and the email addresses you invite.",
            "<b>Votes and comments inside a trip:</b> the questions and options you add, what you tick, and what you write.",
            "<b>Travelers you add without an account,</b> such as children: the name you give them, who pays for them, any allergies you add for them, and their part in the trip’s costs, seats and packing.",
            "<b>Files you upload:</b> passports, IDs, visas and other documents, insurance policies, receipts and closet photos, along with details such as document numbers and expiry dates.",
            "<b>What you ask Storbert,</b> our AI trip planner and assistant, and what he answers.",
            "<b>Your plan and limits:</b> whether you have Premium, and how much of each month’s AI allowance you’ve used. If you buy Premium, we also keep Google Play’s code for the purchase, its dates and whether it renews, but never your card details. We also note how much AI each request used, to know what it costs.",
            "<b>Votes on shared plans:</b> the name you enter, the plans you pick and your comment. Voting doesn’t need an account.",
            "<b>How you use the app:</b> which parts you open and what you do there, such as starting a plan or adding a cost, with simple details like the kind of trip or the number of travelers. This record never holds anything you typed.",
            "<b>Errors and problem reports:</b> when something breaks, what failed and on which kind of page, without who it happened to. If you report a problem, we keep your message, the kind of page you were on, your browser and language, and your account if you’re signed in.",
            "<b>Technical data:</b> your language, time zone and notification choices, the address your browser gives us for notifications if you turn them on, and server logs with your IP address, browser and the pages requested.",
          ],
          "A few of these can be sensitive. A policy or receipt might mention your health, for example, and allergies are health information. Add only what you want kept here.",
        ],
      },
      {
        title: "Signing in with Google",
        body: [
          "If you sign in with Google, we receive your name and email address, and use them only to create your account and sign you in. We don’t get your Google password or access to your Gmail, Calendar, Drive or contacts.",
        ],
      },
      {
        title: "Why we use it",
        body: [
          [
            "<b>To provide the app you signed up for:</b> your account, your trips, reminders and sharing with your group.",
            "<b>To keep it safe and working:</b> logs, backups and limits on repeated sign-in attempts. This is our legitimate interest.",
            "<b>To improve it:</b> we look at which parts are used, what fails and what people report. This is our legitimate interest. You can object by writing to {email}.",
            "<b>Because you chose to:</b> notifications and the optional details above. You can turn notifications off and clear those details at any time.",
          ],
        ],
      },
      {
        title: "Who can see it",
        body: [
          [
            "<b>People on your trip</b> see your name, photo, passport countries, any allergies and medical needs you added, the payment details you haven’t hidden, and everything added to the trip, including its documents, receipts, costs, votes and comments. They can also see and pack the bags of travelers without an account. They don’t see your phone number, home address or date of birth.",
            "<b>Your own documents, closet and saved packing lists</b> are private to you. A document you add to a trip can be opened by everyone on that trip.",
            "<b>Anyone with a trip’s family link</b> can see a read-only page with first names, places, booked flights and stays, and daily plans. It leaves out travelers without an account, costs, documents, emergency details, notes, comments and confirmation numbers. A trip admin can turn it off.",
            "<b>Anyone with a plan’s voting link</b> can see its plans, prices and dates, where you leave from, children’s ages and your first name. Once they vote, they also see everyone’s names, votes and comments. Your budget and note aren’t shown, though a plan can mention something from the note. You can turn the link off.",
            "<b>Anyone with your calendar link</b> can see the events in it, so keep it to yourself.",
            "<b>Whoever runs the server</b> can technically reach stored data, and does so only to fix problems, see how the app is used, answer your requests or meet a legal duty.",
          ],
        ],
      },
      {
        title: "Services that help run Packstork",
        body: [
          "We send each one only what it needs:",
          [
            "<b>Hostinger</b> hosts the server, database and backups, in France.",
            "<b>Cloudflare</b> stores the files you upload, encrypted, in the European Union.",
            "<b>Resend</b> delivers our emails: those about your account, such as the link that confirms your address, the problem reports you send us, and trip invitations. An invitation goes to the address you enter, with your name and the trip’s name and dates.",
            "<b>Neon</b> connects us to AI models made by Google and Anthropic, described in the next section.",
            "<b>Google</b> provides sign-in, maps, place search and airline logos. Your browser loads the maps and logos directly, so Google receives your IP address. <googlePrivacy>Google’s Privacy Policy</googlePrivacy> applies to them.",
            "<b>Google Play</b> takes the payment if you buy Premium in the Android app, and tells us whether the subscription is paid, canceled or refunded.",
            "<b>Tavily</b> receives the web searches Storbert makes.",
            "<b>AeroDataBox, through RapidAPI,</b> receives flight numbers, airports and dates. <b>Open-Meteo</b> receives a place’s coordinates and dates. <b>Frankfurter</b> and an exchange-rate list served by <b>jsDelivr</b> receive currency codes and dates. <b>DuckDuckGo</b> receives the name of a website you link, to find its icon. None of them is told who you are.",
            "<b>Your browser’s maker,</b> such as Google, Apple or Mozilla, delivers notifications if you turn them on.",
          ],
          "If you add a closet photo by pasting a web address, your browser loads it from that website. Some of these companies are outside your country, including in the United States, where privacy law may differ from yours.",
        ],
      },
      {
        title: "How AI is used",
        body: [
          [
            "<b>Reading files:</b> when you add an identity document, insurance policy, receipt or clothing photo, or a file for a trip’s documents, the whole file may be sent to an AI model to tell what it is and fill in the form for you. That includes passport scans. The same goes for a budget spreadsheet you import, and for a booking confirmation you upload or paste, with any names and prices in it. Packstork doesn’t keep the confirmation itself, only the details you add, unless the file is kept with the trip’s documents. With Add any document, that choice is on until you turn it off.",
            "<b>Planning:</b> when Storbert plans a trip, the AI gets the trip you describe. When someone opens plans in another language, the AI gets the plans’ text to translate. When you ask Storbert about a trip, it gets your question, the questions and answers it follows up on, and the trip’s places, dates, plans, bookings and prices, weather, to-dos, shared packing list, budget plan, spending totals by category, and the types and dates of insurance. It gets the number of travelers but not their names or emails, unless someone typed one into a title. It doesn’t get anyone’s own bags, documents, policy details, allergies, votes or comments.",
            "<b>Packing:</b> clothing suggestions use your closet list, the weather and your plans.",
          ],
          "AI only fills in forms and makes suggestions. You decide what to save, and it makes no decisions about you.",
        ],
      },
      {
        title: "Cookies and storage on your device",
        body: [
          "We use cookies to keep you signed in and to remember your language, theme and a few display choices. None are used for advertising. Your browser also remembers some choices, and keeps an offline copy of trips that are under way or about to start, including their documents and emergency page, with the allergies of the people on the trip, and your packing. Expenses you add offline wait there until they are sent. That copy is removed when you sign out, so sign out on a shared device. If you vote on a plan without an account, a cookie remembers your vote for about six months so you can change it.",
        ],
      },
      {
        title: "How long we keep it",
        body: [
          [
            "<b>Your account and trips:</b> until you delete them. Items you delete disappear from the app right away.",
            "<b>Votes:</b> until you remove yours, or the plan is made again or deleted.",
            "<b>Uploaded files:</b> until you delete or replace them, or delete the trip or account they belong to.",
            "<b>Backups:</b> about two weeks, so deleted data and files stay in them for that long.",
            "<b>Web server logs:</b> about two weeks.",
            "<b>Usage records and problem reports:</b> one year. <b>Error records:</b> 90 days after the error last happened. Reports also reach us by email, so a copy can stay in our inbox.",
          ],
        ],
      },
      {
        title: "Deleting your account",
        body: [
          "You can delete your account from the menu on your profile. Trips you own pass to another traveler, along with the documents and policies you added to them. If nobody else is on a trip, it’s deleted.",
          "Your profile, documents, closet, packing lists, saved trip plans, questions to the assistant, usage records and problem reports are erased, along with their files. If you shared costs with others, those costs stay so their balances still add up, under the name “Deleted traveler” and without any of your profile details. Your votes and comments are erased too. Questions you asked the group and travelers you added without an account stay on the trip for the others.",
          "If you have a Premium subscription, we ask Google Play to stop it, and keep only Google’s code for the purchase until that’s done.",
        ],
      },
      {
        title: "Your rights",
        body: [
          "You can see and change most of your data in the app. Depending on where you live, you may also have the right to get a copy of it, have it corrected or erased, limit or object to how it’s used, or move it to another service. Write to {email} and we’ll answer within a month. You can also complain to your country’s data protection authority.",
        ],
      },
      {
        title: "Security",
        body: [
          "Connections are encrypted, passwords are hashed, and files can only be opened by people allowed to see them. No service is perfectly secure. If a breach puts your data at risk, we’ll tell you and the authorities as the law requires.",
        ],
      },
      {
        title: "Children",
        body: [
          "Accounts are for people aged 16 and over, and we check this against the birth date you give when you sign up. If you add a child to your trip, or a child’s details or documents, do it as their parent or guardian, or with that person’s permission.",
        ],
      },
      {
        title: "Changes",
        body: [
          "If this policy changes, we’ll update the date at the top, and tell you in the app or by email when the change is important. See also the <terms>Terms of Use</terms>.",
        ],
      },
    ],
  },
  terms: {
    title: "Terms of Use",
    description: "The rules for using Packstork, and what you can expect from it.",
    intro:
      "These terms are an agreement between you and {operator}, who runs Packstork. By creating an account or using the app, you accept them.",
    sections: [
      {
        title: "What Packstork is",
        body: [
          "Packstork helps groups plan trips together: places, bookings, costs, documents and packing. It’s free to use. Planning with Storbert, asking him questions and AI file reading have monthly limits, which Premium raises. It isn’t a travel agency, insurer or bank. It doesn’t book travel, sell insurance or move money.",
        ],
      },
      {
        title: "Premium",
        body: [
          "Premium is an optional subscription that raises the monthly limits shown on the Premium page. Where it’s on sale, you buy it in the Packstork app for Android, through Google Play. It’s for your account only, and what you don’t use in a month doesn’t carry over.",
          [
            "<b>Price and payment:</b> Google Play shows the price and how often you pay before you confirm. It takes the payment under its own terms.",
            "<b>Renewal:</b> the subscription renews by itself at the end of each period until you cancel. You can cancel at any time in Google Play, under your subscriptions. You then keep Premium until the end of the period you paid for. Removing the app doesn’t cancel it.",
            "<b>Refunds:</b> ask for a refund in Google Play, or write to {email} if that doesn’t work. Canceling stops the next payment but doesn’t refund the last one. You keep any right to cancel a purchase or get your money back that the law gives you.",
            "<b>Deleting your account:</b> this also stops the subscription, and the Premium time you have left is lost.",
            "<b>Changes:</b> if we raise the price or lower what Premium includes, we’ll tell you before it takes effect, so you can cancel first.",
          ],
        ],
      },
      {
        title: "Your account",
        body: [
          [
            "You must be at least 16 years old.",
            "Give accurate details, and use an email address that belongs to you.",
            "Keep your password to yourself. Tell us if you think someone else has used your account.",
            "You can delete your account at any time from your profile.",
          ],
        ],
      },
      {
        title: "Planning with others",
        body: [
          "What you add to a trip is shared with everyone on it, and they can use, change or remove much of it. Trip admins can invite and remove people and share the trip’s family link. Only the person who created the trip can delete it. Invite people you trust, and check before you add a document to a trip.",
        ],
      },
      {
        title: "What you add",
        body: [
          "Your content stays yours. You allow us to store, copy, process and show it only as needed to run Packstork for you and your group, as the <privacy>Privacy Policy</privacy> describes.",
          "Add only what you have the right to share. Get permission before you add another person’s documents or personal details.",
        ],
      },
      {
        title: "Fair use",
        body: [
          "Please don’t:",
          [
            "break the law, or upload anything illegal, harmful or someone else’s without permission",
            "try to reach accounts, trips or files that aren’t shared with you",
            "disrupt the service, get around its limits, or collect data from it automatically",
            "use it to send spam or to harass anyone",
          ],
        ],
      },
      {
        title: "Check before you travel",
        body: [
          "Flight times, weather, exchange rates, prices, maps, visa and entry notes, emergency numbers, and AI suggestions come from other sources or from automated tools. They can be wrong, incomplete or out of date. Confirm anything important with the airline, the place you’re staying, your insurer or the country’s embassy before you book or travel.",
          "The same goes for reminders and details read from your files. Check them, and don’t rely on Packstork as your only copy of a document or your only reminder of a deadline.",
        ],
      },
      {
        title: "Money between travelers",
        body: [
          "Balances are a record of what your group typed in. Paying each other happens outside Packstork, through services such as PayPal, Bit or PayBox, under their own terms. Check the person and the amount before you pay. Disagreements about costs are for your group to settle.",
        ],
      },
      {
        title: "Other companies’ services",
        body: [
          "Packstork links to and uses services we don’t control, such as booking sites, and their terms apply when you use them. Maps and place search come from Google, so using them means you also accept the <mapsTerms>Google Maps terms</mapsTerms> and <googlePrivacy>Google’s Privacy Policy</googlePrivacy>.",
        ],
      },
      {
        title: "Availability and changes to the app",
        body: [
          "We try to keep Packstork running well, but can’t promise it will always be available, free of errors, or keep every feature. If we decide to close it, we’ll try to give you enough notice to save what you need.",
        ],
      },
      {
        title: "Ending access",
        body: [
          "We may suspend or close an account that breaks these terms or puts others at risk. We’ll tell you why when we can, and you can write to us if you think we got it wrong.",
        ],
      },
      {
        title: "Our responsibility",
        body: [
          "Packstork is provided as it is. As far as the law allows, we aren’t responsible for indirect losses, or for losses such as missed flights, refused entry, booking costs or payments between travelers that come from relying on the app.",
          "Nothing here limits responsibility that can’t legally be limited, such as for fraud or for harm caused by gross negligence, or takes away rights you have as a consumer.",
        ],
      },
      {
        title: "Law and disputes",
        body: [
          "The law that applies to these terms is that of the following country: {country}. If you’re a consumer, you also keep the protections of the country you live in. Please write to us first, so we can try to sort things out.",
        ],
      },
      {
        title: "Changes and contact",
        body: [
          "We may update these terms. We’ll change the date at the top, and tell you in the app or by email before an important change takes effect. If you don’t agree with it, you can stop using Packstork and delete your account. Questions? Write to {email}.",
        ],
      },
    ],
  },
};

export default en;
