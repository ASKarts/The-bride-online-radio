export type BibleBook = { id: string; name: string; testament: 'Old Testament' | 'New Testament'; chapters: number };

// Canonical 66-book Protestant collection. IDs follow API.Bible's standard book identifiers.
const CHAPTER_COUNTS: Record<string, number> = { GEN:50, EXO:40, LEV:27, NUM:36, DEU:34, JOS:24, JDG:21, RUT:4, '1SA':31, '2SA':24, '1KI':22, '2KI':25, '1CH':29, '2CH':36, EZR:10, NEH:13, EST:10, JOB:42, PSA:150, PRO:31, ECC:12, SNG:8, ISA:66, JER:52, LAM:5, EZK:48, DAN:12, HOS:14, JOL:3, AMO:9, OBA:1, JON:4, MIC:7, NAM:3, HAB:3, ZEP:3, HAG:2, ZEC:14, MAL:4, MAT:28, MRK:16, LUK:24, JHN:21, ACT:28, ROM:16, '1CO':16, '2CO':13, GAL:6, EPH:6, PHP:4, COL:4, '1TH':5, '2TH':3, '1TI':6, '2TI':4, TIT:3, PHM:1, HEB:13, JAS:5, '1PE':5, '2PE':3, '1JN':5, '2JN':1, '3JN':1, JUD:1, REV:22 };

export const BIBLE_BOOKS: BibleBook[] = [
  ['GEN','Genesis','Old Testament'],['EXO','Exodus','Old Testament'],['LEV','Leviticus','Old Testament'],['NUM','Numbers','Old Testament'],['DEU','Deuteronomy','Old Testament'],
  ['JOS','Joshua','Old Testament'],['JDG','Judges','Old Testament'],['RUT','Ruth','Old Testament'],['1SA','1 Samuel','Old Testament'],['2SA','2 Samuel','Old Testament'],
  ['1KI','1 Kings','Old Testament'],['2KI','2 Kings','Old Testament'],['1CH','1 Chronicles','Old Testament'],['2CH','2 Chronicles','Old Testament'],['EZR','Ezra','Old Testament'],
  ['NEH','Nehemiah','Old Testament'],['EST','Esther','Old Testament'],['JOB','Job','Old Testament'],['PSA','Psalms','Old Testament'],['PRO','Proverbs','Old Testament'],
  ['ECC','Ecclesiastes','Old Testament'],['SNG','Song of Solomon','Old Testament'],['ISA','Isaiah','Old Testament'],['JER','Jeremiah','Old Testament'],['LAM','Lamentations','Old Testament'],
  ['EZK','Ezekiel','Old Testament'],['DAN','Daniel','Old Testament'],['HOS','Hosea','Old Testament'],['JOL','Joel','Old Testament'],['AMO','Amos','Old Testament'],
  ['OBA','Obadiah','Old Testament'],['JON','Jonah','Old Testament'],['MIC','Micah','Old Testament'],['NAM','Nahum','Old Testament'],['HAB','Habakkuk','Old Testament'],
  ['ZEP','Zephaniah','Old Testament'],['HAG','Haggai','Old Testament'],['ZEC','Zechariah','Old Testament'],['MAL','Malachi','Old Testament'],
  ['MAT','Matthew','New Testament'],['MRK','Mark','New Testament'],['LUK','Luke','New Testament'],['JHN','John','New Testament'],['ACT','Acts','New Testament'],
  ['ROM','Romans','New Testament'],['1CO','1 Corinthians','New Testament'],['2CO','2 Corinthians','New Testament'],['GAL','Galatians','New Testament'],['EPH','Ephesians','New Testament'],
  ['PHP','Philippians','New Testament'],['COL','Colossians','New Testament'],['1TH','1 Thessalonians','New Testament'],['2TH','2 Thessalonians','New Testament'],['1TI','1 Timothy','New Testament'],
  ['2TI','2 Timothy','New Testament'],['TIT','Titus','New Testament'],['PHM','Philemon','New Testament'],['HEB','Hebrews','New Testament'],['JAS','James','New Testament'],
  ['1PE','1 Peter','New Testament'],['2PE','2 Peter','New Testament'],['1JN','1 John','New Testament'],['2JN','2 John','New Testament'],['3JN','3 John','New Testament'],
  ['JUD','Jude','New Testament'],['REV','Revelation','New Testament'],
].map(([id,name,testament]) => ({ id, name, testament, chapters: CHAPTER_COUNTS[id] } as BibleBook));

export const DEFAULT_BIBLE_ID = '9879dbb7cfe39e4d-01'; // World English Bible (WEB), open-access/public-domain edition