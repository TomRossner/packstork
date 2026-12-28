/** Storbert, the stork: who he is, what he says next to forms and answers, and his lines while he works. */
const storbert = {
  more: "Hear more from Storbert",
  loading: "One moment…",
  plan: "Plan with Storbert",
  meet: {
    title: "Meet Storbert",
    body: "Storbert is your AI travel guide. He plans whole trips, spots what's missing and suggests changes. You decide what to add.",
    planTitle: "Plans a trip from scratch",
    planBody: "Tell him who's going, when and your budget. He compares flights, stays and ways to get around.",
    spotTitle: "Spots what's missing",
    spotBody: "A night without a stay, or no ride from the airport: he points it out.",
    askTitle: "Helps on every trip",
    askBody: "Ask for a cheaper stay or an idea for a rainy day. Nothing changes until you add it.",
    honest: "Storbert is an AI and can be wrong. Check prices and times before you book.",
  },
  planner: {
    hello: "Hi, I'm Storbert, your AI travel guide. Tell me who's going and when, and I'll do the searching.",
    places: "Not sure where to go? Leave the places empty, and I'll suggest three.",
    children: "Traveling with children? Add their ages, and I'll price each child separately.",
    booking: "I never book anything. You get the links, and you decide.",
  },
  ask: {
    hello: "Hi, I'm Storbert. I can see this trip's places, dates and bookings. What do you need?",
    detail: "Details help me. “A stay with a pool, under €150 a night” works better than “a nice hotel”.",
    change: "Plans changed? Tell me what happened, and I'll suggest what to do.",
    check: "I can be wrong, so check prices and times before you book.",
  },
  work: {
    thinking: "Let me think about what suits your group.",
    searching: "I'm checking flights, stays and prices.",
    writing: "I'm putting a plan together from what I found.",
    fixing: "One detail doesn't add up. I'm fixing it.",
  },
  found: "Here's what I found. Compare the plans and pick the one you like.",
  added: "Your trip is updated!",
  next: {
    title: "Planning another trip?",
    body: "Tell me your dates and budget, and I'll suggest plans to compare.",
  },
  empty: {
    button: "Ask Storbert for ideas",
  },
  panel: {
    title: "Ask Storbert about this section",
    all: "All questions and answers",
    ready: "Storbert has an answer",
    working: "Storbert is working on it",
    askedIn: "Asked in {section}",
  },
  sections: {
    stays: {
      hint: "I can find places to stay, or swap an idea for a better one.",
      ask1: "Find somewhere to stay for the nights that have no stay yet.",
      ask2: "Swap the stays we haven't booked for cheaper ones.",
      ask3: "Are our stays close to what we're doing?",
    },
    schedule: {
      hint: "I can fill a free day, or swap something that no longer fits.",
      ask1: "Suggest a few things to do on this trip.",
      ask2: "It might rain: swap an outdoor plan for something indoors.",
      ask3: "How do we get from the airport to our stay?",
    },
    map: {
      hint: "I can suggest places to add, and things to do at each one.",
      ask1: "Suggest a place worth adding to this trip.",
      ask2: "What's worth seeing near our stays?",
      ask3: "Are any of our stops too far apart?",
    },
    packing: {
      hint: "I can add to the shared list, or take off what you won't need. I can't see anyone's own bags.",
      ask1: "What should be on the shared packing list?",
      ask2: "What do we need for the weather there?",
      ask3: "Take off what we won't need.",
    },
    money: {
      hint: "I can fill in the budget plan and look for savings. I see totals, not who paid.",
      ask1: "What's missing from our budget plan?",
      ask2: "Where can we save money?",
      ask3: "How much should we plan for food?",
    },
    insurance: {
      hint: "I can explain what cover to look for. I can't read your policies, so check the details with the insurer.",
      ask1: "What should our insurance cover on this trip?",
      ask2: "Do our policies cover all the trip's dates?",
      ask3: "Roughly what would insurance cost us?",
    },
    todos: {
      hint: "I can suggest what to sort out before you go, and take out what's no longer needed.",
      ask1: "What should we get done before this trip?",
      ask2: "What do we need to book early?",
      ask3: "Take out to-dos we no longer need.",
    },
  },
};

export default storbert;
