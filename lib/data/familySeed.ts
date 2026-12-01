/**
 * The family tree as researched (updated Dec 1, 2026): the Quigley, Toronto and Hamway line documents in
 * Drive (Claude/Personal/...). Each person carries the strongest evidence for their place in the
 * line: confirmed (a record says it), family (family information), probable or unconfirmed.
 * This is the starting copy; edits made on the page are stored separately and layered on top.
 */
export type Status = "confirmed" | "family" | "probable" | "unconfirmed";
export type Person = {
  id: string; name: string; aka?: string;
  born?: string; bornPlace?: string; died?: string; diedPlace?: string;
  father?: string; mother?: string;
  status: Status; line?: string;
  immigrant?: { from: string; arrived?: string; note?: string };
  facts: string[];
  sources?: { label: string; url: string }[];
};
export type Line = { key: string; name: string; side: "dad" | "mom"; origin: string; doc?: string; summary: string };

export const DOCS = {
  quigley: "https://docs.google.com/document/d/1wi9dxwpAuLeaw6i330nX2qZ-OFmKyhFWypo_IZxb8VY/edit",
  toronto: "https://docs.google.com/document/d/1NnQaivqv0mKtNbMM6agmpDVH2fyKfF32SknlhUiPJW4/edit",
  hamway: "https://docs.google.com/document/d/1r7IEUGOBXTUkdeY7E9lfnGC7zAapOsgDdj_30Ox1dZY/edit",
};

export const LINES: Line[] = [
  { key: "quigley", name: "Quigley", side: "dad", origin: "Ireland", doc: DOCS.quigley, summary: "William Quigley and Catherine Denver, both born in Ireland, were in New York by about 1861. Their county and arrival year are still unknown." },
  { key: "keating", name: "Keating", side: "dad", origin: "Ireland", doc: DOCS.quigley, summary: "Michael Keating (born 1843, Ireland) arrived in 1864 and settled in Waterbury, Connecticut, with his wife Mary." },
  { key: "barry", name: "Barry", side: "dad", origin: "England", doc: DOCS.quigley, summary: "Frank Barry, born 1865 in England (Liverpool, per a public tree), arrived in 1887 and raised his family in Chicago." },
  { key: "duffy", name: "Duffy", side: "dad", origin: "Not yet traced", doc: DOCS.quigley, summary: "Grandma Esther's father Albert Duffy was born in Dubuque, Iowa, in 1894. The Duffy and Olden immigrants are the next step." },
  { key: "toronto", name: "Toronto (di Taranto)", side: "mom", origin: "Italy (Basilicata)", doc: DOCS.toronto, summary: "Felice Antonio di Taranto and Carmela d'Agrosa, both from Marsico Nuovo, Potenza. Felice came about 1897; the family settled in Lodi, New Jersey. Italian civil records take the line back to Felice's great-grandparents, Antonio di Taranto and Angela Pasquariello." },
  { key: "maita", name: "Maita (Merino)", side: "mom", origin: "Italy (Sicily)", doc: DOCS.toronto, summary: "James and Clara Maita came from Sicily with Carmine, Nancy and young Charles and settled on lower Monroe Street in Passaic in 1906 (Clara's memoir). Clara wrote that her father was born in Messina; his draft card points to San Giovanni Gemini." },
  { key: "geraci", name: "Geraci", side: "mom", origin: "Italy", doc: DOCS.toronto, summary: "Anna Maita's family: her father Frank Geraci, who died when she was small, her mother Amelia (born a Messineo) and her brother Peter, a barber, in Passaic (Clara's memoir and Grandma Rosemarie). \"Jaritz/Jarretz\" in later records is a phonetic spelling of Geraci." },
  { key: "hamway", name: "Hamway", side: "mom", origin: "Syria (Damascus)", doc: DOCS.hamway, summary: "Joseph Hamway, born 1883 in Damascus, arrived about 1901 and settled in Paterson, New Jersey, with his wife Rose (Cattiny) and his mother Rose." },
  { key: "sakey", name: "Sakey", side: "mom", origin: "Syria (Damascus)", doc: DOCS.hamway, summary: "Louis Sakey, born 1884 in Damascus, arrived in New York in 1913 by way of Patras, Greece, and raised his family in Boston with his wife Rose Razook. His parents were probably John and Lillie Sakey; his brother George and sister Alice (Iash) lived alongside them in Boston." },
];

const FS = (ark: string) => `https://www.familysearch.org/ark:/61903/1:1:${ark}`;

export const PEOPLE: Person[] = [
  { id: "collin", name: "Michael Collin Quigley", born: "1990", status: "family", father: "chris", mother: "robin", facts: ["Goes by Collin."] },

  /* ---------------- Dad's side ---------------- */
  { id: "chris", name: "Christopher Joseph Quigley", born: "Feb 6, 1961", bornPlace: "Chicago, Illinois", status: "confirmed", line: "quigley", father: "jmq", mother: "esther",
    facts: ["Grew up in Chicago; moved with the family to Tucson.", "Siblings: John Michael Jr. (\"Mike\"), Mary Colette, Daniel Patrick, Thomas More (d. 2006), Patrick Albert and Kevin Duffy, all named in his father's 2018 obituary."] },
  { id: "jmq", name: "Hon. John Michael \"Mike\" Quigley", born: "Nov 29, 1936", bornPlace: "South Side of Chicago", died: "Jan 30, 2018", diedPlace: "Tucson, Arizona", status: "confirmed", line: "quigley", father: "georgefq", mother: "adelaide",
    facts: ["St. Ignatius High School; John Carroll University; Loyola law school, cum laude, 1960.", "Lawyer, then a Pima County Superior Court judge until retirement.", "Moved the family from Chicago to Tucson.", "Siblings: George Francis Jr. (1929–1992), Margaret Patricia (Ryan) (1930–2000), James Edward (1931–1983).", "Very proud of his Irish heritage (obituary)."],
    sources: [{ label: "Obituary (2018), Chicago Tribune / Legacy.com", url: "https://www.legacy.com/us/obituaries/chicagotribune/name/john-quigley-obituary?id=2823859" }] },
  { id: "esther", name: "Esther Therese Duffy", aka: "Esther Quigley", born: "Sep 8, 1937", bornPlace: "Chicago, Illinois", status: "confirmed", line: "duffy", father: "albert", mother: "maryabarry",
    facts: ["Married Judge Mike Quigley.", "Parents Albert P. Duffy and Mary Barry (Cook County birth index; 1940 and 1950 censuses)."],
    sources: [{ label: "1940 census: Albert Duffy household, Chicago", url: FS("KWBC-R9P") }] },
  { id: "georgefq", name: "George Francis Quigley", born: "1901–1902", bornPlace: "Waterbury, Connecticut", died: "Sep 18, 1969", diedPlace: "Tucson, Arizona", status: "confirmed", line: "quigley", father: "wjq", mother: "margaretk",
    facts: ["Moved to Chicago as a child, between 1901 and 1910; lived there 1910–1950 (censuses).", "Married Adelaide M. Barry June 23, 1926, Cook County.", "Buried Holy Hope Cemetery, Tucson (death date and burial from a public tree; unconfirmed)."],
    sources: [{ label: "1910 census: George F. in William Quigley's household, Chicago", url: FS("MKC7-57D") }] },
  { id: "adelaide", name: "Adelaide Mary Philomine Barry", born: "May 29, 1900", bornPlace: "Chicago, Illinois", died: "Dec 30, 1959", status: "confirmed", line: "barry", father: "frankb", mother: "marysullivan",
    facts: ["Buried Holy Sepulchre Cemetery, Alsip, Illinois.", "Parents Frank Barry and Mary Adelaide Sullivan (1900, 1910 and 1920 censuses)."] },
  { id: "albert", name: "Albert Patrick Duffy", born: "Aug 24, 1894", bornPlace: "Dubuque, Iowa", died: "Oct 11, 1972", status: "confirmed", line: "duffy", father: "jamesduffy", mother: "maryolden",
    facts: ["Married Mary Barry Sep 3, 1919, Chicago.", "Parents James E. Duffy and Mary Ellen Olden (Cook County death index)."] },
  { id: "maryabarry", name: "Mary A. Barry", born: "about 1896–1897", bornPlace: "Chicago", status: "confirmed", line: "duffy",
    facts: ["A second Barry family: nothing yet links her to Adelaide Barry's family.", "Her parents are not yet identified."] },
  { id: "wjq", name: "William Joseph Quigley", born: "Feb 13, 1869", bornPlace: "Port Carbon, Schuylkill Co., Pennsylvania", died: "Feb 23, 1923", diedPlace: "Chicago", status: "confirmed", line: "quigley", father: "williamq", mother: "catherine",
    facts: ["Married Margaret Elizabeth Keating Nov 30, 1895, Waterbury, Connecticut.", "Moves: Port Carbon, PA (1870) → Brooklyn (1880) → Waterbury, CT (by 1896) → Chicago (by 1910).", "Buried Mount Olivet Cemetery, Chicago."] },
  { id: "margaretk", name: "Margaret Elizabeth Keating", born: "Mar 1873", bornPlace: "Connecticut", status: "confirmed", line: "keating", father: "michaelk", mother: "maryk",
    facts: ["In 1900 she and William lived with her parents in Waterbury, with children Ester and Clifford."] },
  { id: "frankb", name: "Francis Joseph \"Frank\" Barry", born: "Dec 1865", bornPlace: "England (Liverpool, per a public tree)", died: "Sep 7, 1934 (tree)", diedPlace: "Chicago", status: "confirmed", line: "barry",
    immigrant: { from: "England", arrived: "1887" }, facts: ["1900 census, Chicago Ward 30: born England, arrived 1887, both parents born England.", "Public tree gives his parents as James Barry and Mary Brannigan (unconfirmed)."],
    sources: [{ label: "1900 census: Frank Barry household, Chicago", url: FS("MSQT-B8Y") }] },
  { id: "marysullivan", name: "Mary Adelaide Sullivan", born: "about 1866", bornPlace: "Louisville, Kentucky", died: "Jul 19, 1924 (tree)", status: "confirmed", line: "barry",
    facts: ["1880 census, Louisville: age 13, parents John and Louisa Sullivan, both born in New York.", "Her immigrant ancestors are at least one generation further back."],
    sources: [{ label: "1880 census: John Sullivan household, Louisville", url: FS("MCCB-L9S") }] },
  { id: "jamesduffy", name: "James E. Duffy", status: "confirmed", line: "duffy", facts: ["Named as Albert's father in the Cook County death index.", "Next step: Iowa censuses, 1895–1910."] },
  { id: "maryolden", name: "Mary Ellen Olden", status: "confirmed", line: "duffy", facts: ["Named as Albert's mother in the Cook County death index."] },
  { id: "williamq", name: "William Quigley", born: "about 1830–1836", bornPlace: "Ireland", died: "Apr 17, 1881 (probable)", diedPlace: "Flatbush, Brooklyn", status: "confirmed", line: "quigley",
    immigrant: { from: "Ireland", arrived: "by about 1861", note: "County and ship unknown" },
    facts: ["The first Quigley in the line to come to the U.S.", "1870 census, Port Carbon, PA, and 1880 census, Brooklyn 2nd Ward.", "Probable death: Flatbush, April 17, 1881, age 47; a death-record search was ordered from the NYC Municipal Archives Nov 28, 2026."],
    sources: [{ label: "1870 census: Port Carbon, PA", url: FS("MZT3-LDH") }, { label: "1880 census: Brooklyn", url: FS("MZ8F-X3Q") }, { label: "Death and burial index, 1881", url: FS("FD1M-4YS") }] },
  { id: "catherine", name: "Catherine Denver", born: "about 1833–1834", bornPlace: "Ireland", died: "1902 (tree)", status: "confirmed", line: "quigley",
    immigrant: { from: "Ireland", arrived: "by about 1861" },
    facts: ["Named as William Joseph's mother on his death record.", "The Denver surname is most common in County Down and Belfast parish registers (a lead only).", "Listed in the 1882–84 Brooklyn directory, apparently widowed."] },
  { id: "michaelk", name: "Michael Keating", born: "Apr 1843", bornPlace: "Ireland", status: "confirmed", line: "keating", immigrant: { from: "Ireland", arrived: "1864" },
    facts: ["1900 census, Waterbury Ward 4: born Ireland, arrived 1864, married 30 years."], sources: [{ label: "1900 census: Michael Keating household, Waterbury", url: FS("M978-BCM") }] },
  { id: "maryk", name: "Mary Keating", aka: "née Fitzgerald (per a public tree)", born: "about 1842", bornPlace: "Ireland", status: "confirmed", line: "keating", immigrant: { from: "Ireland" },
    facts: ["1900 census: 58, born Ireland. Maiden name Fitzgerald is from a public tree only."] },

  /* ---------------- Mom's side ---------------- */
  { id: "robin", name: "Robin Toronto", aka: "now Ricciardi; previously Quigley", bornPlace: "New Jersey", status: "family", line: "toronto", father: "raymond", mother: "rosemarie", facts: ["A pharmacist."] },
  { id: "raymond", name: "Raymond Philip Toronto", aka: "Ray", born: "Oct 7, 1939", bornPlace: "New Jersey", status: "confirmed", line: "toronto", father: "salvatore", mother: "clara",
    facts: ["Clara and Sal's first son; christened in the spring of 1940 with Uncle Jim Toronto and Aunt Millie (Clara's sister) as godparents (Clara's memoir).", "Big sister Elinor helped get his diapers and powder ready and kept checking on him (Clara's memoir).", "1950 census, Garfield, NJ: son of J. Salvatore and Clara Toronto, with sister Eleanor.", "Named in his mother Clara's 2013 obituary as \"Raymond (Rosemarie) of Arizona\"."] },
  { id: "rosemarie", name: "Rosemarie Hamway", aka: "Rosemarie Toronto", born: "Sep 6, 1940", bornPlace: "St. Joseph's Hospital, Paterson, New Jersey", status: "confirmed", line: "hamway", father: "georgeh", mother: "anne",
    facts: ["The \"Rose M. Hamway\" of the 1950 census in Somerville, Massachusetts, with her brother Joseph G. (1943–2010).", "Born at St. Joseph's Hospital in Paterson (Rosemarie).", "Says her side of the family is from Damascus."],
    sources: [{ label: "1950 census: Rose M. Hamway, Somerville, MA", url: FS("6F3C-RMSV") }] },
  { id: "salvatore", name: "Salvatore J. Toronto", aka: "Sal", born: "about 1912", bornPlace: "New York", status: "confirmed", line: "toronto", father: "felice", mother: "carmela",
    facts: ["In 1920 he was 8, living in Lodi, NJ, with Felix and Carmela.", "Worked at the Garfield garment shop run by his brothers Pete and Joe, where he met Clara; they got engaged on her birthday and married November 3, 1935 (Clara's memoir).", "A patient, kind father who helped with homework every night (Clara's memoir).", "In 1950 lived in Garfield, NJ, with Clara, Eleanor and Raymond.", "Died while their youngest, Sal Jr., was still a boy, in the 1950s (Clara's memoir). Exact date not found yet."] },
  { id: "clara", name: "Clara Maita", aka: "Clara Toronto", born: "Jul 1, 1917", bornPlace: "Passaic, New Jersey", died: "Jul 18, 2013", diedPlace: "San Diego, California", status: "confirmed", line: "maita", father: "charles", mother: "anna",
    facts: ["Born on Monroe Street in Passaic on her father's birthday; baptized at home by the barber across the street when she turned blue at three days old (her memoir).", "Oldest of 11 children of Charles and Anna Maita; siblings she names include Millie (1919), Nellie (1923), Eleanor (1925), Jimmy (1927), Al (1929), Bill (1931), Mootsy and Rose.", "Left school after eighth grade, went to continuation school, and worked in garment shops; met Sal Toronto at his brothers' shop in Garfield.", "Married Salvatore Toronto November 3, 1935; children Elinor Mildred (Dec 14, 1936), Raymond Philip (Oct 7, 1939) and Sal Jr.", "Later worked at the Sandy Shop; then for Marriott Corp. in New Jersey and the San Diego school system.", "Wrote a handwritten autobiography: see Family stories."],
    sources: [{ label: "Obituary (2013), Dignity Memorial", url: "https://www.dignitymemorial.com/obituaries/san-diego-ca/clara-toronto-5608680" }] },
  { id: "georgeh", name: "George Hamway", born: "Sep 27, 1913", bornPlace: "Paterson, New Jersey", died: "May 11, 1988", diedPlace: "Scottsdale, Arizona", status: "confirmed", line: "hamway", father: "josephh", mother: "rosec",
    facts: ["Married Anne Sakey in New Jersey in 1938.", "Paterson (1940) → Somerville, MA (1950) → Scottsdale."],
    sources: [{ label: "Social Security file: George Hamway", url: FS("6K96-N7W4") }] },
  { id: "anne", name: "Anne Sakey", aka: "Anne Hamway", born: "Dec 10, 1913", bornPlace: "New York", died: "Jun 26, 1979", diedPlace: "Scottsdale, Arizona", status: "confirmed", line: "sakey", father: "louis", mother: "roser",
    facts: ["Buried Paradise Memorial Gardens, Scottsdale.", "Grew up in Boston; \"Akey\" in the 1938 marriage index is a misspelling of Sakey."] },
  { id: "felice", name: "Felice Antonio di Taranto", aka: "Felix / Philip Toronto", born: "Apr 12, 1869", bornPlace: "Marsico Nuovo, Potenza, Italy", died: "1957 (tree)", diedPlace: "Lodi, New Jersey", status: "confirmed", line: "toronto", father: "vito", mother: "mariagrazia",
    immigrant: { from: "Italy (Marsico Nuovo, Basilicata)", arrived: "about 1897", note: "Ship not yet found" },
    facts: ["Married Carmela d'Agrosa in Marsico Nuovo, Dec 1, 1892; he was a contadino (farm worker).", "\"Toronto\" is the Americanized spelling of di Taranto; he also went by Philip.", "Family lived in New York City, then Lodi, NJ, by 1913.", "Children named in the 1920 census: Peter, Anthony (\"Ansbury\"), Joseph, Frank, Grace, Salvatore, Concetta and Vincent.", "His and Carmela's first son, Vito, was born in Marsico in 1893 and died there Sep 25, 1894, before they emigrated.", "His older brother Giuseppe died in Boston, Nov 19, 1896, aged 40; probably the Giuseppe Taranto of Marsico who arrived in 1893."],
    sources: [{ label: "Baptism, Marsico Nuovo, 1869", url: FS("XQPP-BJ9Q") }, { label: "Marriage, Marsico Nuovo, 1892", url: FS("X32F-GF29") }, { label: "1920 census: Lodi, NJ", url: FS("M4PL-CMM") }, { label: "Death of son Vito, Marsico Nuovo, 1894", url: FS("X3G4-JRZC") }, { label: "Death of brother Giuseppe, Boston, 1896", url: FS("FH45-L66") }] },
  { id: "carmela", name: "Carmela d'Agrosa", born: "about 1875", bornPlace: "Marsico Nuovo, Potenza, Italy", status: "confirmed", line: "toronto", father: "giuseppeda", mother: "angela",
    immigrant: { from: "Italy (Marsico Nuovo, Basilicata)", note: "Came separately with son Peter; manifest not found" },
    facts: ["17 at her marriage in 1892.", "Not in Felice's household in 1950; probably died before then.", "The FamilySearch tree attaches the wrong Carmela d'Agrosa (born 1880, daughter of Antonio d'Agrosa and Rosaria Laino); her marriage record names her parents as Giuseppe and Angela."] },
  { id: "charles", name: "Charles Maita", aka: "also Merino, Marino, Maida", born: "Jul 1, 1897", bornPlace: "Sicily: Messina per his daughter Clara; San Giovanni Gemini per his draft card", father: "jamesm", mother: "claram", died: "Jan 1968", diedPlace: "Passaic, New Jersey", status: "confirmed", line: "maita",
    immigrant: { from: "Italy (Sicily)", arrived: "1906", note: "Came at about age 9" },
    facts: ["Came to Passaic in 1906 with his parents James and Clara, brother Carmine (ten years older) and sister Nancy, settling on lower Monroe Street (Clara's memoir).", "Death: January 1968 per the Social Security Death Index; his wife's 1975 obituary says 1969.", "Shared a birthday, July 1, with his daughter Clara (her memoir; the Social Security index also says July 1).", "WWI draft card gives birthplace \"San Juanagemic, Italy\", most likely San Giovanni Gemini, and names a relative, James Merino, likely his father.", "Married Anna at 19; worked as a mechanic (trained with Barnum & Bailey), a hotel chef, a truck driver, and later a weaver at Botany Worsted Mills (Clara's memoir).", "Owned a bus company at one point but lost it gambling (Rosemarie).", "Never naturalized: alien case file A-3655944; copies requested from the National Archives at Kansas City, Nov 28, 2026."],
    sources: [{ label: "WWI draft registration", url: FS("7XRJ-96T2") }, { label: "Index to Alien Case Files", url: FS("QK8J-58W2") }] },
  { id: "anna", name: "Anna Geraci", aka: "Anna Maita; maiden name recorded as Jaritz / Jarretz", born: "May 29, 1900", bornPlace: "Passaic, New Jersey", died: "Mar 15, 1975", diedPlace: "Paterson, New Jersey", status: "confirmed", line: "geraci", father: "frankg", mother: "amelia",
    facts: ["Born a building or two from where Clara was later born, in Passaic (Clara's memoir).", "Maiden name Geraci: Clara's memoir names her mother's family as the Geracis, and Rosemarie confirms Anna was born in Passaic on May 29, 1900, to Frank Geraci and Amelia Messineo. Her children's Social Security files spell it Jaritz or Jarretz, probably a phonetic rendering of Geraci.", "Married Charles Maita in April 1916, at 16 (sponsors Charles and Maria Senzano); mother of 11, starting with Clara in 1917.", "Died March 15, 1975, at St. Joseph Hospital, Paterson, at 74; a member of Mt. Carmel R.C. Church, Passaic (Herald-News obituary, March 18, 1975).", "Grew up with Charles in the same tenement; they did homework together on the hallway stairs (Clara's memoir)."] },
  { id: "frankg", name: "Frank Geraci", bornPlace: "Italy (probably)", died: "when Anna was a little girl", diedPlace: "Passaic, NJ", status: "family", line: "geraci",
    facts: ["Anna's father, named in Clara's memoir. Died when Anna was small."] },
  { id: "amelia", name: "Amelia Messineo", aka: "Amelia Geraci; \"Namela\"", bornPlace: "Italy (probably)", died: "May 22, 1932 or 1933", diedPlace: "Passaic, NJ", status: "family", line: "geraci",
    immigrant: { from: "Italy", note: "Clara thought she came on the same boat as the Maitas, but Anna was born in Passaic in 1900, so the family was here earlier" },
    facts: ["Clara's grandmother: born a Messineo (Rosemarie's spelling; Clara's memoir writes Messino), married Frank Geraci. Widowed young; lost two or three sets of twins at birth or as infants.", "Worked as a cleaning woman at the Harding Handkerchief factory; a devout Catholic who went to church every morning on her way to work.", "Her nephews included Dr. Bongiorno of Paterson, who moved to California, and Frank Messineo, in real estate in Garfield.", "Died May 22, 1932 or 1933, after a stroke (Clara's memoir)."] },
  { id: "jamesm", name: "James Maita", aka: "Jim; \"Nono\"", bornPlace: "Sicily", diedPlace: "Clifton, New Jersey", status: "family", line: "maita",
    immigrant: { from: "Italy (Sicily)", arrived: "1906" },
    facts: ["Came to Passaic in 1906 with his wife Clara and children Carmine, Nancy and Charles (Clara's memoir). His relatives lived in Bayonne.", "Worked in a chemical factory in Garfield until his eyesight failed; played the \"labra\" (a jaw harp) at Sunday gatherings. A quiet, gentle man.", "Promised $50 to the next grandchild if it was a boy, and kept his promise (Clara's memoir).", "Probably the \"James Merino\" named as a relative on Charles's WWI draft card.", "Rosemarie also names James and Clara as Charles's parents, with Carmine and Nancy as his brother and sister."] },
  { id: "claram", name: "Clara Polusa", aka: "Clara Maita; \"Nana\"", bornPlace: "Sicily", diedPlace: "Clifton, New Jersey", status: "family", line: "maita",
    immigrant: { from: "Italy (Sicily)", arrived: "1906" },
    facts: ["Maiden name Polusa, per Rosemarie; her granddaughter Clara's memoir spells it Polusi, Paluzza or Palusa.", "Godmother to her granddaughter and namesake Clara, born 1917.", "Had a sense of humor and often made the family laugh; diabetic in later years and told to drink goat's milk."] },
  { id: "josephh", name: "Joseph Hamway", born: "Jul 25, 1883", bornPlace: "Damascus, Syria", died: "Apr 1967", diedPlace: "Paterson, New Jersey", status: "confirmed", line: "hamway", mother: "roseh",
    immigrant: { from: "Syria (Damascus)", arrived: "about 1901", note: "Ship not yet found" },
    facts: ["Settled in Paterson, NJ; children Helen, Addy, George and Louis.", "Never naturalized: alien case file A-1791860; copies requested from the National Archives at Kansas City, Nov 28, 2026.", "Buried Laurel Grove Memorial Park, Totowa, NJ."],
    sources: [{ label: "WWI draft registration", url: FS("7F7P-B6N2") }, { label: "1920 census: Paterson", url: FS("M4YH-X58") }] },
  { id: "rosec", name: "Rose Cattiny", aka: "Rose Hamway", born: "about 1883", bornPlace: "Syria", status: "confirmed", line: "hamway", immigrant: { from: "Syria" },
    facts: ["Maiden name from George's Social Security file; the original Arabic spelling isn't known."] },
  { id: "louis", name: "Louis Sakey", born: "May 4, 1884", bornPlace: "Damascus, Syria", status: "confirmed", line: "sakey", father: "johns", mother: "lillies",
    immigrant: { from: "Syria (Damascus)", arrived: "Apr 30, 1913", note: "Sailed from Patras, Greece" },
    facts: ["A storekeeper at 34 Dwight St., Boston, in 1925.", "Declaration of intention to become a citizen, Boston, 1925.", "With his brother George he owned a good deal of property at Revere Beach; at one time they lived on Hudson Street in Boston, with their sister (Mrs. Iash) in the same building; the brothers gave a house to an orphanage in Damascus (Rosemarie).", "Brother George Sakey (also George Hanna Sakey), born 1885 in Damascus, married Beatrice (Badriah) Arbeeny; sister Alice, born about 1898, married Tony Iash (probable).", "Named a daughter Lilly (born 1922), probably for his mother."],
    sources: [{ label: "Declaration of intention, 1925", url: FS("6PRW-16XD") }, { label: "1930 census: Boston", url: FS("XQ5T-L5T") }] },
  { id: "roser", name: "Rose Razook", aka: "Rose Sakey", born: "about 1893", bornPlace: "Syria", status: "confirmed", line: "sakey", immigrant: { from: "Syria" },
    facts: ["Maiden name from two of her children's Social Security files."] },
  { id: "vito", name: "Vito Antonio di Taranto", born: "about 1814–1818", bornPlace: "Marsico Nuovo, Potenza, Italy", died: "Jun 17, 1869", diedPlace: "Marsico Nuovo", status: "confirmed", line: "toronto", father: "gianuario", mother: "antoniaf",
    facts: ["Named in Felice's baptism and marriage records. Stayed in Italy.", "A contadino (farm worker); died in Marsico Nuovo at 51 the year Felice was born. His death record names his parents, Gianuario di Taranto and Antonia Fiore.", "The FamilySearch tree gives his birth as Aug 12, 1814."],
    sources: [{ label: "Death, Marsico Nuovo, 1869", url: FS("X32F-GNXJ") }] },
  { id: "mariagrazia", name: "Maria Grazia Laino", aka: "Maria Grazia Carolina Laino", born: "Mar 16, 1828 (tree)", bornPlace: "Marsico Nuovo, Potenza, Italy", died: "Jan 16, 1907 (tree)", diedPlace: "Marsico Nuovo", status: "confirmed", line: "toronto", father: "luigil", mother: "mariaantonia",
    facts: ["Named in Felice's baptism and marriage records, and as Vito's wife in his 1869 death record. Stayed in Italy.", "Dates and parents from the FamilySearch tree (28 sources); her own baptism hasn't been found yet."] },
  { id: "gianuario", name: "Gianuario di Taranto", born: "about 1787 (tree)", bornPlace: "Marsico Nuovo, Potenza, Italy", died: "Jun 14, 1866", diedPlace: "Marsico Nuovo", status: "confirmed", line: "toronto", father: "antoniot", mother: "angelap",
    facts: ["Named as Vito's father in Vito's 1869 death record.", "His own death record names his wife, Antonia Fiore, and his parents, Antonio di Taranto and Angela Pasquariello.", "The tree says he married Antonia Jan 9, 1812, in Marsico Nuovo, and gives them eleven children (unconfirmed)."],
    sources: [{ label: "Death, Marsico Nuovo, 1866", url: FS("X32F-LTFH") }] },
  { id: "antoniaf", name: "Antonia Fiore", born: "1792 (tree)", bornPlace: "Marsico Nuovo, Potenza, Italy", died: "1866 (tree)", status: "confirmed", line: "toronto",
    facts: ["Named as Vito's mother in his 1869 death record and as Gianuario's wife in his 1866 death record."] },
  { id: "antoniot", name: "Antonio di Taranto", born: "about 1750 (tree)", bornPlace: "Marsico Nuovo, Potenza, Italy", died: "1801 (tree)", status: "confirmed", line: "toronto",
    facts: ["Named as Gianuario's father in Gianuario's 1866 death record.", "The FamilySearch tree pairs him instead with a Maria Rosa Notar Francesco (married Feb 9, 1766); he may have married twice, but the record is the stronger source."] },
  { id: "angelap", name: "Angela Pasquariello", bornPlace: "Italy (probably Marsico Nuovo)", status: "confirmed", line: "toronto",
    facts: ["Named as Gianuario's mother in his 1866 death record."] },
  { id: "luigil", name: "Luigi Augustale Laino", born: "1796 (tree)", bornPlace: "Marsico Nuovo, Potenza, Italy", died: "1857 (tree)", status: "probable", line: "toronto",
    facts: ["Married Maria Antonia Spolidoro Dec 1, 1821, in Marsico Nuovo (tree).", "Records confirm he and Maria Antonia had children in Marsico Nuovo, such as Maria Agata Laino (about 1848–1898)."],
    sources: [{ label: "Death of daughter Maria Agata Laino, 1898", url: FS("X32F-5PZJ") }] },
  { id: "mariaantonia", name: "Maria Antonia Spolidoro", born: "1807 (tree)", bornPlace: "Marsico Nuovo, Potenza, Italy", died: "1891 (tree)", status: "probable", line: "toronto",
    facts: ["Maria Grazia Laino's mother, per the FamilySearch tree; named as a parent in other Laino children's records."] },
  { id: "giuseppeda", name: "Giuseppe d'Agrosa", bornPlace: "Italy", status: "confirmed", line: "toronto", facts: ["Carmela's father, named in her 1892 marriage record."] },
  { id: "angela", name: "Angela Giardano", bornPlace: "Italy", status: "confirmed", line: "toronto", facts: ["Carmela's mother, named in her 1892 marriage record."] },
  { id: "johns", name: "John Sakey", born: "about 1855", bornPlace: "Syria", status: "probable", line: "sakey", immigrant: { from: "Syria" },
    facts: ["In the 1930 Boston census, aged 75, on the same page as George and Beatrice Sakey, with Alice and Tony Iash's family on the page before.", "George's middle name Hanna (Arabic for John) points to a father named John. A death record naming his children would confirm it."],
    sources: [{ label: "1930 census: John and Lillie Sakey, Boston", url: FS("XQ5T-LR6") }] },
  { id: "lillies", name: "Lillie Sakey", born: "about 1864", bornPlace: "Syria", status: "probable", line: "sakey", immigrant: { from: "Syria" },
    facts: ["John's wife; 66 in the 1930 Boston census.", "Louis named a daughter Lilly in 1922."] },
  { id: "roseh", name: "Rose Hamway (the elder)", born: "about 1860–1863", bornPlace: "Syria", status: "confirmed", line: "hamway", immigrant: { from: "Syria" },
    facts: ["Joseph's mother; lived with him in Paterson in 1910 and 1920.", "Her husband (Joseph's father) isn't named in any record found."] },
];

/** Records requested and research still open. */
export const RESEARCH: { id: string; text: string; status: "waiting" | "open"; since?: string }[] = [
  { id: "afile-maita", text: "Alien case file A-3655944 for Charles Maita (arrival, ship, hometown): National Archives at Kansas City", status: "waiting", since: "2026-11-28" },
  { id: "afile-hamway", text: "Alien case file A-1791860 for Joseph Hamway: National Archives at Kansas City", status: "waiting", since: "2026-11-28" },
  { id: "nyc-death", text: "Death record for William Quigley (Brooklyn/Flatbush, Apr 1881): NYC Municipal Archives, by mail", status: "waiting", since: "2026-11-28" },
  { id: "q-county", text: "William Quigley and Catherine Denver's county in Ireland: their marriage record (New York or Brooklyn parish, about 1855–1861), death and burial records", status: "open" },
  { id: "felice-ship", text: "Felice di Taranto's ship (about 1895–1898, under Di Taranto, Taranto, Toranto) and his naturalization papers", status: "open" },
  { id: "hamway-ship", text: "Joseph Hamway's ship (Ellis Island about 1900–1902, as Hamway, Hamwi, Hamwey, Hamoui)", status: "open" },
  { id: "duffy-iowa", text: "James E. Duffy and Mary Ellen Olden in Iowa censuses, 1895–1910", status: "open" },
  { id: "geraci-name", text: "Frank and Amelia (Messineo) Geraci in the 1900–1910 Passaic censuses, Frank's death, and their Italian hometown. Leads: Vincenzo Geraci (b. 1858) and Gandolf Geraci (b. 1887) in Passaic Ward 1, 1910", status: "open" },
  { id: "maita-1906", text: "The Maitas' 1906 arrival (James, Clara, Carmine, Nancy and Charles): search 1906 manifests under Maita, Maida, Merino and Marino. The A-file should give Charles's town (Messina or San Giovanni Gemini)", status: "open" },
  { id: "sal-death", text: "Salvatore Toronto's death (1950s, New Jersey, per Clara's memoir)", status: "open" },
  { id: "mom-questions", text: "Ask Mom: who Gloria Sakey was; whether John and Lillie Sakey are remembered; stories about Damascus, the orphanage and the Revere Beach properties; stories about Marsico Nuovo", status: "open" },
  { id: "sakey-parents", text: "Confirm John and Lillie Sakey as Louis's parents: their Boston death records (1930s–40s) and the 1920 Boston census (Hudson Street)", status: "open" },
  { id: "dagrosa", text: "Carmela d'Agrosa's baptism (Marsico Nuovo, about 1875) and her parents Giuseppe d'Agrosa and Angela Giardano", status: "open" },
  { id: "laino-baptism", text: "Maria Grazia Laino's 1828 baptism in Marsico Nuovo, to confirm her parents Luigi Laino and Maria Antonia Spolidoro", status: "open" },
];
