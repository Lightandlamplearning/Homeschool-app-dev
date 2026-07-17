import type { AppState, Book, Student } from "./types";
import { uid } from "./types";

/**
 * Seed data. Students and book lists follow the family's AmblesideOnline
 * placements (curated from the official AO booklists — the parent can add,
 * remove, and reorder everything in the app).
 */

const madelene: Student = { id: "st-madelene", name: "Madelene", yearLabel: "AO Year 8 Lite", color: "#5E86A0" };
const grayson: Student = { id: "st-grayson", name: "Grayson", yearLabel: "AO Year 5", color: "#7FA377" };
const jaxon: Student = { id: "st-jaxon", name: "Jaxon", yearLabel: "AO Year 3.5", color: "#D9A441" };
const bowen: Student = { id: "st-bowen", name: "Bowen", yearLabel: "AO Year 2", color: "#2C4A36" };

type SeedBook = [title: string, author: string, subject: string];

const year8lite: SeedBook[] = [
  ["The Bible: Numbers, Deuteronomy, Joshua; Matthew; Psalms 56–105", "", "Bible"],
  ["The Screwtape Letters", "C. S. Lewis", "Bible"],
  ["The New World (A History of the English-Speaking Peoples, Vol. 2)", "Winston Churchill", "History & Biography"],
  ["A Man for All Seasons", "Robert Bolt", "History & Biography"],
  ["Ourselves", "Charlotte Mason", "Citizenship & Government"],
  ["Utopia", "Thomas More", "Citizenship & Government"],
  ["Whatever Happened to Justice?", "Richard Maybury", "Citizenship & Government"],
  ["Plutarch's Lives (one Life per term)", "Plutarch", "Citizenship & Government"],
  ["Kon-Tiki", "Thor Heyerdahl", "Geography"],
  ["English Literature for Boys and Girls", "H. E. Marshall", "Literature"],
  ["Westward Ho!", "Charles Kingsley", "Literature"],
  ["The Holy War", "John Bunyan", "Literature"],
  ["Fierce Wars and Faithful Loves (The Faerie Queene, Book I)", "Edmund Spenser", "Poetry"],
  ["The Chemical History of a Candle", "Michael Faraday", "Science & Nature"],
  ["Napoleon's Buttons: 17 Molecules That Changed History", "Penny Le Couteur & Jay Burreson", "Science & Nature"],
  ["Don Quixote", "Miguel de Cervantes", "Free Reads"],
];

const year5: SeedBook[] = [
  ["The Bible: 1 & 2 Kings; the Ministry of Jesus", "", "Bible"],
  ["This Country of Ours", "H. E. Marshall", "History & Biography"],
  ["Abraham Lincoln's World", "Genevieve Foster", "History & Biography"],
  ["Of Courage Undaunted: Across the Continent with Lewis and Clark", "James Daugherty", "History & Biography"],
  ["Trial and Triumph: Stories from Church History", "Richard Hannula", "History & Biography"],
  ["Plutarch's Lives (one Life per term)", "Plutarch", "Citizenship & Government"],
  ["The Age of Fable", "Thomas Bulfinch", "Literature"],
  ["King Arthur and His Knights of the Round Table", "Roger Lancelyn Green", "Literature"],
  ["Oliver Twist", "Charles Dickens", "Literature"],
  ["Kim", "Rudyard Kipling", "Literature"],
  ["The Song of Hiawatha", "Henry Wadsworth Longfellow", "Poetry"],
  ["The Complete Book of Marvels", "Richard Halliburton", "Geography"],
  ["Wild Animals I Have Known", "Ernest Thompson Seton", "Science & Nature"],
  ["Madam How and Lady Why, Vol. II", "Charles Kingsley", "Science & Nature"],
  ["Great Inventors and Their Inventions", "Frank P. Bachman", "Science & Nature"],
  ["Little Women", "Louisa May Alcott", "Free Reads"],
  ["Treasure Island", "Robert Louis Stevenson", "Free Reads"],
];

const year35: SeedBook[] = [
  ["On the Shores of the Great Sea", "M. B. Synge", "History & Biography"],
  ["The Men Who Found America", "Frederick Winthrop Hutchinson", "History & Biography"],
  ["Thirty More Famous Stories Retold", "James Baldwin", "History & Biography"],
  ["The Story of Sir Walter Raleigh", "Margaret Duncan Kelly", "History & Biography"],
  ["English Fairy Tales", "Joseph Jacobs", "Literature"],
  ["Men of Iron", "Howard Pyle", "Literature"],
  ["At the Back of the North Wind", "George MacDonald", "Literature"],
  ["Five Little Peppers and How They Grew", "Margaret Sidney", "Literature"],
  ["The Oxford Book of Children's Verse", "Iona & Peter Opie (eds.)", "Poetry"],
  ["Uncle Robert's Visit", "Francis W. Parker & Nellie Lathrop Helm", "Geography"],
  ["Peeps at Many Lands: Burma", "R. Talbot Kelly", "Geography"],
  ["The Secret of Everyday Things", "Jean Henri Fabre", "Science & Nature"],
  ["Ways of Wood Folk", "William J. Long", "Science & Nature"],
  ["A Little Brother to the Bear", "William J. Long", "Science & Nature"],
  ["The Wonderful Wizard of Oz", "L. Frank Baum", "Free Reads"],
  ["Little Lord Fauntleroy", "Frances Hodgson Burnett", "Free Reads"],
];

const year2: SeedBook[] = [
  ["The Bible: Stories of Moses; Luke 19–24; Matthew 1–7", "", "Bible"],
  ["An Island Story", "H. E. Marshall", "History & Biography"],
  ["A Child's History of the World", "Virgil M. Hillyer", "History & Biography"],
  ["The Little Duke", "Charlotte Yonge", "History & Biography"],
  ["Joan of Arc", "Diane Stanley", "History & Biography"],
  ["Tales from Shakespeare", "Charles & Mary Lamb", "Literature"],
  ["Parables from Nature", "Margaret Gatty", "Literature"],
  ["Pilgrim's Progress, Book 1", "John Bunyan", "Literature"],
  ["Understood Betsy", "Dorothy Canfield Fisher", "Literature"],
  ["The Wind in the Willows", "Kenneth Grahame", "Literature"],
  ["The Merry Adventures of Robin Hood", "Howard Pyle", "Literature"],
  ["AmblesideOnline Poetry Anthology, Volume 2", "de la Mare, Field, Riley, Rossetti", "Poetry"],
  ["Tree in the Trail", "Holling C. Holling", "Geography"],
  ["The Burgess Animal Book for Children", "Thornton W. Burgess", "Science & Nature"],
  ["Heidi", "Johanna Spyri", "Free Reads"],
  ["Little House on the Prairie", "Laura Ingalls Wilder", "Free Reads"],
];

function makeBooks(studentId: string, seeds: SeedBook[], term: string): Book[] {
  const orderBySubject: Record<string, number> = {};
  return seeds.map(([title, author, subject]) => {
    orderBySubject[subject] = (orderBySubject[subject] ?? 0) + 1;
    return {
      id: uid(),
      studentId,
      title,
      author,
      subject,
      term,
      sortOrder: orderBySubject[subject],
      resources: [],
    };
  });
}

const HOOPLA_URL = "https://www.hoopladigital.com/search?q=the%20taming%20of%20the%20shrew&type=audiobook";
const PICTURE_STUDY_URL = "https://www.amblesideonline.org/artists";
const COMPOSER_URL = "https://www.amblesideonline.org/composers";
const YOTO_URL = "https://share.yoto.co/s/5LG4dX1nkkoX96AnUrtbny";

export function buildSeedState(): AppState {
  const term = "Term 1";
  const books = [
    ...makeBooks(madelene.id, year8lite, term),
    ...makeBooks(grayson.id, year5, term),
    ...makeBooks(jaxon.id, year35, term),
    ...makeBooks(bowen.id, year2, term),
  ];

  return {
    version: 1,
    settings: {
      greeting: "Good morning",
      termLabel: "Term 1 · 2026–2027",
      targetDays: 180,
      monthlyGoal: 16,
      firstDayISO: null,
      lastDayISO: null,
      kidMode: false,
      theme: {
        paper: "#F1F4EA",
        card: "#FBFCF7",
        pine: "#2C4A36",
        moss: "#7FA377",
        mossSoft: "#DCE8D6",
        gold: "#D9A441",
        goldSoft: "#F5E7C8",
        blue: "#5E86A0",
        ink: "#253128",
        inkSoft: "#5F6E62",
        line: "#D8DFCF",
      },
    },
    students: [madelene, grayson, jaxon, bowen],
    books,
    checklists: [
      {
        id: "cl-bible",
        name: "Daily Bible Reading",
        builtin: "bible",
        position: 0,
        entries: [
          "Genesis 37", "Genesis 39", "Genesis 40", "Genesis 41", "Genesis 42",
          "Genesis 43", "Genesis 44", "Genesis 45", "Genesis 46", "Genesis 47",
        ].map((label) => ({ id: uid(), label })),
      },
      {
        id: "cl-nature",
        name: "Nature Study",
        builtin: "nature",
        position: 0,
        entries: [],
      },
    ],
    loops: [
      {
        id: "loop-morning",
        name: "Morning Time Loop",
        builtin: "morning",
        position: 0,
        cycles: 0,
        items: [
          {
            id: uid(),
            title: "Shakespeare — Reading 1",
            studentIds: [madelene.id, grayson.id],
            usesReadingSchedule: true,
            resource: { id: uid(), type: "link", label: "Listen on Hoopla", url: HOOPLA_URL },
          },
          {
            id: uid(),
            title: "Artist Study",
            studentIds: [],
            resource: { id: uid(), type: "link", label: "AO Picture Study", url: PICTURE_STUDY_URL },
          },
          {
            id: uid(),
            title: "Plutarch",
            studentIds: [madelene.id, grayson.id],
            resource: null,
          },
          {
            id: uid(),
            title: "Pilgrim's Progress",
            studentIds: [jaxon.id, bowen.id],
            resource: { id: uid(), type: "link", label: "Yoto playlist", url: YOTO_URL },
          },
          {
            id: uid(),
            title: "Shakespeare — Reading 2",
            studentIds: [madelene.id, grayson.id],
            usesReadingSchedule: true,
            resource: { id: uid(), type: "link", label: "Listen on Hoopla", url: HOOPLA_URL },
          },
        ],
      },
      {
        id: "loop-lunch",
        name: "Lunch Time Loop",
        builtin: "lunch",
        position: 0,
        cycles: 0,
        items: [
          {
            id: uid(),
            title: "Composer Study",
            studentIds: [],
            resource: { id: uid(), type: "link", label: "AO Composer Study", url: COMPOSER_URL },
          },
          {
            id: uid(),
            title: "Tales from Shakespeare",
            studentIds: [jaxon.id, bowen.id],
            resource: null,
          },
        ],
      },
    ],
    readingSchedule: {
      playTitle: "The Taming of the Shrew",
      position: 0,
      entries: [
        "Act 1, Scene 1 (Part 1)", "Act 1, Scene 1 (Part 2)", "Act 1, Scene 2",
        "Act 2, Scene 1 (Part 1)", "Act 2, Scene 1 (Part 2)", "Act 3, Scene 1",
        "Act 3, Scene 2", "Act 4, Scene 1", "Act 4, Scene 2", "Act 4, Scene 3",
        "Act 4, Scenes 4–5", "Act 5, Scene 1", "Act 5, Scene 2",
      ].map((label) => ({ id: uid(), label })),
    },
    hymnWeeks: [
      { id: uid(), label: "Week 1", hymnTitle: "Placeholder hymn — edit me", hymnUrl: "https://www.youtube.com/@folksongsandhymns", folkTitle: "Placeholder folk song — edit me", folkUrl: "https://www.youtube.com/@folksongsandhymns" },
      { id: uid(), label: "Week 2", hymnTitle: "Placeholder hymn — edit me", hymnUrl: "https://www.youtube.com/@folksongsandhymns", folkTitle: "Placeholder folk song — edit me", folkUrl: "https://www.youtube.com/@folksongsandhymns" },
      { id: uid(), label: "Week 3", hymnTitle: "Placeholder hymn — edit me", hymnUrl: "https://www.youtube.com/@folksongsandhymns", folkTitle: "Placeholder folk song — edit me", folkUrl: "https://www.youtube.com/@folksongsandhymns" },
      { id: uid(), label: "Week 4", hymnTitle: "Placeholder hymn — edit me", hymnUrl: "https://www.youtube.com/@folksongsandhymns", folkTitle: "Placeholder folk song — edit me", folkUrl: "https://www.youtube.com/@folksongsandhymns" },
    ],
    hymnWeekIndex: 0,
    attendance: {},
    portfolioFolders: [
      { id: "pf-family", name: "Whole Family", driveUrl: "" },
      { id: "pf-madelene", name: "Madelene", driveUrl: "" },
      { id: "pf-grayson", name: "Grayson", driveUrl: "" },
      { id: "pf-jaxon", name: "Jaxon", driveUrl: "" },
      { id: "pf-bowen", name: "Bowen", driveUrl: "" },
    ],
    portfolio: [],
    reports: [],
    notifications: [
      {
        id: uid(),
        dateISO: new Date().toISOString(),
        title: "Welcome to Morning Loop",
        body: "Everything you see is editable — tap the pencil on any card. Set your first day of school in Settings to start report card reminders.",
        read: false,
      },
    ],
    firedReminders: [],
  };
}
