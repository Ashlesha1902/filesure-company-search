FileSure – Company Search
Technical implementation plan
Recommended approach
 3-hour development target


The objective is to build a lightweight company-search platform that can identify the correct company even when a user enters an incomplete name, makes a spelling mistake, or searches using an old company name or registration number.

For a three-hour take-home assignment, I recommend a client-side website using HTML, CSS, JavaScript, Fuse.js and Papa Parse.

This approach avoids unnecessary backend development while providing all the functionality requested by FileSure.
1. Recommended technology stack
Technology	Purpose	Reason for selection
HTML5	Website structure	Simple and beginner-friendly
CSS3	Styling and responsive design	Full control over the interface
JavaScript	Application logic	Handles searching and filtering
Fuse.js	Fuzzy searching	Handles spelling mistakes and approximate matches
Papa Parse	CSV processing	Reads the supplied CSV in the browser
GitHub	Source code management	Public repository and version history
Vercel	Deployment	Simple deployment of static websites
Why not React or a backend?
React, Node.js, Express and databases are useful for larger applications, but they introduce additional setup and development time.

Our dataset contains only 600 records. Loading these records into browser memory is practical.

We don't need:
- User authentication.
- A database.
- API development.
- Server-side search.
- A complicated build process.
Important implementation decision: Keep the original CSV as the source of truth. Use Papa Parse to load it and Fuse.js to search the parsed records.

This also means we don't need to manually convert or recreate the 600 company records.
2. Fuzzy search implementation
This is the most important technical part of the project.
What is fuzzy searching?
Normal searching looks for an exact text match.

For example:
Search query	Normal search
Tata Motors	Match
Tata Motor	May not match
Tta Motors	No match
Tata	Match if substring search is implemented
Fuzzy searching allows approximate matches, so a user doesn't have to type the company name perfectly.

We will use Fuse.js, a lightweight JavaScript fuzzy-search library.
2.1 Searchable fields
We will configure Fuse.js to search three fields:
Field	Search priority	Purpose
name	High	Current company name
old_name	High	Previous company name
company_number	Special handling	Registration number
Current and previous company names will be indexed for fuzzy matching.

Registration numbers will receive separate deterministic matching logic, explained in Section 3.
2.2 Handling different search scenarios
Scenario A – Exact company name
Tata Motors
Exact match

The correct company should appear at the top.

Scenario B – Partial company name
Tata
Partial matches

Companies containing the entered text should be returned.

Scenario C – Spelling mistake
Tata Moters
Fuzzy match

Fuse.js should identify the approximate company name.

Scenario D – Previous company name
Previous company name
Old-name match

The corresponding record should be displayed with its current name.

2.3 How Fuse.js will rank results
Fuse.js calculates a match score.
- A lower score indicates a better match.
- Exact matches should rank above approximate matches.
- We will give current and previous names appropriate search weights.
- Results will be sorted by relevance.
An illustrative configuration:
Setting	Proposed value	Purpose
Threshold	0.35	Controls fuzzy-match tolerance
Ignore location	True	Allows matches beyond the beginning of a name
Minimum match length	2	Avoids excessive one-character matches
Include score	True	Allows relevance-based sorting
These are starting values, not guaranteed optimal settings. We will adjust them using actual test queries.

Important design decision: Very short queries should be treated conservatively. A single letter should not produce hundreds of misleading fuzzy matches.
3. Company registration number search
Registration numbers need different handling from company names.

In the supplied dataset:
- All 600 registration numbers are present.
- All 600 are unique.
- All are 21 characters long.
Registration numbers are identifiers, not ordinary words. Therefore, we should not rely on fuzzy matching alone.
Proposed search logic
We will use three matching levels:
1. Exact match: The complete registration number matches.
2. Prefix or partial match: The entered registration number is part of a registration number.
3. Normalised match: Ignore accidental spaces and differences in letter case.
For example:
User input	Expected behaviour
Exact registration number	Return the exact company
First 8 characters	Return matching registration numbers
Lowercase registration number	Return the correct company
Registration number with spaces	Normalise and search
Incorrect registration number	Show no results unless a valid partial match exists
We should avoid aggressively applying fuzzy matching to registration numbers because even a one-character error could point to an entirely different company.

Ranking priority: Exact registration number match first, followed by partial registration number matches, then company-name matches.

This is an important distinction to explain during your technical interview.
4. Website architecture and folder structure
I recommend keeping the project structure small.

We can build the complete website with just five main files.
Proposed project structure
company-search/

index.html

Main webpage structure and search interface.
css/

style.css

Colours, typography, layout and responsiveness.

js/

app.js

CSV loading, search, filtering and rendering.

data/

companies.csv

The original supplied dataset, unchanged.

README.md

Project description, setup and usage instructions.


What each file will do
1. index.html

Contains:
- Website header and branding.
- Search bar.
- State dropdown.
- Company status dropdown.
- Search results section.
- Loading, empty and no-results messages.
- References to CSS, JavaScript and external libraries.
2. css/style.css

Contains:
- Purple and white colour palette.
- Typography and spacing.
- Search-bar styling.
- Company result cards or rows.
- Filter styling.
- Responsive mobile layout.
- Hover and focus effects.
3. js/app.js

This will be the main application file.

It will handle:
- Loading the CSV.
- Converting CSV records into JavaScript objects.
- Handling missing old company names.
- Initialising Fuse.js.
- Processing search queries.
- Applying state and status filters.
- Sorting results.
- Displaying company information.
- Handling empty and invalid inputs.
4. data/companies.csv

Contains the actual 600 records provided by FileSure.

We will not modify the original company information.

5. README.md

Will explain the project, technology stack, features, and how to run it.
How the website will work internally
Application flow
1. Page loads
   
   Browser opens index.html.
2. CSV is loaded
   
   Papa Parse reads companies.csv.
3. Data is processed
   
   JavaScript normalises searchable fields and handles missing values.
4. Search engine is initialised
   
   Fuse.js indexes current and previous company names.
5. User enters a query
   
   JavaScript determines whether to perform registration-number or name searching.
6. Filters are applied
   
   State and company status filters narrow the matching records.
7. Results are displayed
   
   Matching company records appear with relevant identifying information.

5. State and company status filters
The filters must work together with the search rather than independently.

We will use two dropdown filters:
- State
- Company status
Both will have an All option selected by default.
Example
Suppose the user searches for:

Manthan Logistics

And selects:
- State: Maharashtra
- Status: Active
The application should return only records that satisfy all three conditions:
1. Company name matches the search.
2. State is Maharashtra.
3. Company status is Active.
In logical terms:
\[
\text{Final Results} =
\text{Search Matches}
\cap
\text{State Matches}
\cap
\text{Status Matches}
\]

Proposed filtering sequence
1. Read the search input.
2. Find matching records using the appropriate search method.
3. Apply the selected state filter.
4. Apply the selected status filter.
5. Display the final results.
When the user changes a filter, the results should update immediately without requiring another search-button click.

When both filters are set to All, all matching search results should be displayed.

Important: We will filter the records returned by the search engine, not search only within the currently visible results. This avoids incorrect behaviour when users change filters.
Result display
Each company result should contain enough information to distinguish similar names.
Manthan Logistics Private Limited
Active

Illustrative layout, not a live dataset result

Company registration number

U41667KA1994PTC104110
State

Karnataka

Incorporated

1994

Paid-up capital

As per CSV

Previous name

Not available



We should also display a small label indicating why a record matched, such as:
- Current name match
- Previous name match
- Registration number match
This makes the search experience more transparent.
6. Potential data-handling issues
Based on the supplied CSV, these are the issues we need to account for.
Data observation	Risk	Implementation decision
510 missing old names	Search errors or empty matches	Convert missing values to empty strings
424 unique current names	Similar or repeated names	Display registration number and state
132 repeated-name groups	Incorrect company identification	Display all relevant records
29 current/old-name overlaps	Duplicate-looking search results	Deduplicate by company number
10 different states	Inconsistent filter options if hardcoded	Generate dropdown options from data
4 different statuses	Filter mismatch	Use exact values from CSV
Registration numbers are strings	Leading characters could be lost	Always treat them as strings
Capital values are integers	Formatting may look unprofessional	Format as Indian currency
Additional implementation precautions
A. Missing values

Never call string methods directly on a missing old_name value without first handling it.

B. HTML injection

Company names and other CSV values should be rendered using safe DOM text methods such as textContent, not inserted as untrusted HTML.

C. Long queries

Set a reasonable query length limit, for example 100 characters. Display a clear validation message if the user exceeds it.

D. Empty search

If the search input is empty, show all companies initially or show a clear starting state. We can choose the first approach because it makes the filters immediately useful.

E. CSV loading failure

If the CSV cannot load, display an understandable error instead of showing an empty result list that suggests no companies exist.

F. Data integrity

Don't change registration numbers, company names, statuses or capital values during normalisation. Normalise separate search strings rather than overwriting original fields.
7. Practical development sequence – 3 hours
We should work in a time-boxed manner. Core functionality and deployment take priority over decorative features.
Three-hour development schedule
Total estimated time
180 min

Project setup and CSV loading

15 min


Website structure and design

30 min


Search implementation

40 min


Filters and result rendering

30 min


Testing and debugging

25 min


GitHub and deployment

25 min


Final verification

15 min



Phase 1 – Project setup (15 minutes)
Tasks:
- Create the project folder.
- Open it in VS Code.
- Create the folder structure.
- Place the supplied CSV inside the data folder.
- Set up the HTML page.
- Connect the required JavaScript libraries.
Completion condition: The browser can load the CSV and display the number of company records.
Phase 2 – Interface design (30 minutes)
Tasks:
- Create the header.
- Design the search bar.
- Add state and status dropdowns.
- Create the company result layout.
- Apply purple and white styling.
- Make the page responsive.
Completion condition: The interface looks professional on both desktop and mobile, even before search functionality is completed.
Phase 3 – Search implementation (40 minutes)
Tasks:
- Parse the CSV using Papa Parse.
- Initialise Fuse.js.
- Implement exact and partial company-name searching.
- Implement fuzzy matching.
- Implement previous-name searching.
- Implement registration-number searching.
- Add relevance ranking.
Completion condition: All four search methods return appropriate records.
Phase 4 – Filters and result rendering (30 minutes)
Tasks:
- Generate state dropdown options.
- Generate status dropdown options.
- Combine search and filters.
- Display relevant company information.
- Add match-type labels.
- Handle empty and no-results states.
Completion condition: Search and both filters work together correctly.
Phase 5 – Testing (25 minutes)
Use these test cases:
Test	Input/action	Expected result
Exact name	Existing company name	Correct company
Partial name	First word of a name	Relevant matches
Misspelling	Slightly incorrect name	Approximate match
Old name	Existing previous name	Current company record
Registration	Exact company number	Exact company
Similar names	Repeated company name	Multiple distinct records
State filter	Maharashtra	Maharashtra records only
Status filter	Active	Active records only
Combined filter	Name + Maharashtra + Active	All conditions satisfied
Empty query	No search text	All records or starting state
No results	Random unmatched text	Helpful no-results message
Long query	More than 100 characters	Validation message
Completion condition: No major search, filtering or display errors.
Phase 6 – GitHub and deployment (25 minutes)
Tasks:
1. Create a public GitHub repository.
2. Upload the complete source code.
3. Verify that the CSV is included.
4. Connect the repository to Vercel.
5. Deploy the website.
6. Test the deployed website, not just the local version.
Completion condition: Anyone with the public URL can open and use the website.
Phase 7 – Final verification (15 minutes)
Check:
- All 600 records load.
- Search works.
- Filters work together.
- Mobile layout works.
- No console errors.
- No broken CSV paths.
- GitHub repository is public.
- Live deployment is accessible.
Keep your AI conversation exports and video preparation for the final submission checklist, rather than sacrificing core development time.
8. Important implementation decisions to remember for your interview
These are the technical decisions I would particularly recommend explaining to FileSure.
Interview question	Your explanation
Why Fuse.js?	It provides lightweight fuzzy searching without requiring a backend.
Why JavaScript?	It allows us to process the CSV and perform searches directly in the browser.
Why Papa Parse?	It makes reading CSV files easier and handles CSV formatting properly.
Why not use a database?	The dataset has only 600 records, so client-side processing is sufficient.
How do you handle duplicate names?	I use company registration numbers to distinguish records.
How do you handle old names?	I include previous company names in the searchable fields.
How do filters work?	Search results are narrowed using state and status conditions.
How do you prevent incorrect registration matches?	I prioritise exact and partial identifier matching instead of relying on fuzzy matching.
9. Features to prioritise
To finish within three hours, divide the features into two categories.
Must have
Core functionality
- CSV loading
- Exact search
- Fuzzy search
- Previous-name search
- Registration-number search
- State and status filters
- Responsive layout
- Error handling
- Deployment


If time permits
Enhancements
- Search suggestions
- Highlight matching text
- Advanced animations
- Sort by incorporation date
- Pagination
- Dark mode



My recommendation is to avoid pagination initially because 600 records are manageable. Also, don't spend too much time on animations or extra dashboard features.
10. Final recommended approach
The project should follow this architecture:
Company Search – Technical blueprint
600 company records

Original CSV supplied by FileSure
Papa Parse

CSV parsing and data preparation
JavaScript + Fuse.js

Name searching, old-name matching and relevance ranking
Combined filtering

State, status and registration-number logic
Responsive website

HTML + CSS + JavaScript
Vercel deployment

Publicly accessible website

One final recommendation: Make correctness more important than the number of features. A simple website that correctly searches all 600 records, handles duplicate names and combines filters properly is stronger than a visually impressive website with unreliable search results.
Next step
If this plan looks good, we can begin Stage 2: setting up the project in VS Code.

We'll create the folders, place your CSV, and verify that the browser successfully reads all 600 records before moving to the actual interface.

No code has been generated yet, as requested.
If you want, I can:
- Desarrollar el archivo js/app.js
- Crear el código HTML de index.html
- Escribir instrucciones para README.md
