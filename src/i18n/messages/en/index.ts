import account from "./account";
import auth from "./auth";
import closet from "./closet";
import common from "./common";
import documents from "./documents";
import guide from "./guide";
import insurance from "./insurance";
import labels from "./labels";
import mail from "./mail";
import map from "./map";
import money from "./money";
import moneyExport from "./moneyExport";
import nav from "./nav";
import noticePrefs from "./noticePrefs";
import notifications from "./notifications";
import packing from "./packing";
import premium from "./premium";
import profile from "./profile";
import schedule from "./schedule";
import trips from "./trips";
import todos from "./todos";
import ui from "./ui";
import weather from "./weather";
import transport from "./transport";
import calendar from "./calendar";
import today from "./today";
import offline from "./offline";
import offlineExpenses from "./offlineExpenses";
import receipts from "./receipts";
import copy from "./copy";
import share from "./share";
import payments from "./payments";
import entry from "./entry";
import booking from "./booking";
import bookingImport from "./bookingImport";
import planner from "./planner";
import assistant from "./assistant";
import storbert from "./storbert";
import report from "./report";
import votes from "./votes";
import polls from "./polls";
import search from "./search";
import comments from "./comments";
import households from "./households";
import emergency from "./emergency";
import files from "./files";
import joinHint from "./joinHint";

export const messages = {
  assistant,
  storbert,
  report,
  votes,
  polls,
  search,
  comments,
  households,
  emergency,
  files,
  joinHint,
  booking,
  bookingImport,
  planner,
  entry,
  payments,
  share,
  copy,
  receipts,
  offline,
  offlineExpenses,
  today,
  calendar,
  transport,
  account,
  auth,
  closet,
  common,
  documents,
  guide,
  insurance,
  labels,
  mail,
  map,
  money,
  moneyExport,
  nav,
  noticePrefs,
  notifications,
  packing,
  premium,
  profile,
  schedule,
  todos,
  trips,
  ui,
  weather,
};

export type Messages = typeof messages;
