FileSure – Development Stage 1: Interface and project setup
We will build this in two stages:
- Stage 1 (this response): Analyse the dataset, establish the project structure, and create the complete HTML and CSS interface.
- Stage 2 (later): Connect the CSV, implement the hybrid search engine, filters, ranking and pagination.
I will not add search functionality or pretend the interface is already connected to the dataset.
1. CSV dataset analysis
I inspected the uploaded companies.csv file.
Total records
600
Company records
Total columns
7
Company attributes
Previous names available
90
510 records have no previous name
Unique registration numbers
600
No duplicate CINs found
Column names and data types
Column	Data type	Missing values	Purpose
company_number	String	0	Unique company identifier
name	String	0	Current registered name
old_name	String	510	Previous registered name
state	String	0	Registered state
incorporated	Date string	0	Incorporation date
status	String	0	Company status
paid_up_capital_inr	Integer	0	Paid-up capital
Important observations:
- All 600 registration numbers are 21 characters long.
- There are 424 unique current company names, so some companies share names.
- There are no duplicate complete rows.
- The 90 previous-name entries should be searchable in the next development stage.
- Capital values range from ₹2,00,000 to ₹4,99,00,000.
- Incorporation dates range from 5 January 1985 to 17 December 2024.
- No invalid dates or negative capital values were detected.
- The dataset contains 10 states and 4 company statuses.
Company statuses
Status	Records
Active	339
Amalgamated	91
Strike Off	85
Under Liquidation	85
Total	600
Data inconsistencies and precautions
The dataset is generally clean. The main issue is that old_name is missing for 510 companies. This is expected missing information, not necessarily bad data.

There are also repeated current company names. Therefore, we must use company_number as the unique identifier rather than the company name.

For the next stage, we will:
1. Keep the original CSV unchanged.
2. Treat all registration numbers as strings.
3. Convert missing previous names into empty strings internally.
4. Preserve the original company names for display.
5. Format capital values as Indian rupees in the result cards.
2. Recommended project folder structure
Create this folder structure in VS Code:
FileSure/
│
├── index.html
├── style.css
├── script.js
│
└── data/
    └── companies.csv
For this stage, we are creating only index.html and style.css.

In the next stage:
- script.js will contain CSV loading, data preparation, Fuse.js search, filtering and pagination.
- companies.csv will contain your original dataset.
Keep the CSV inside the data folder so the project remains organised.
3. How the files will interact
index.html

Page structure, search field, filters and results container
style.css

Appearance, responsive layout and card styling
script.js

Future search and application logic
data/companies.csv

600 company records
In simple terms:
- HTML creates the elements and gives them IDs.
- CSS styles those elements.
- JavaScript will later access those IDs and populate the results.
- PapaParse will read the CSV.
- Fuse.js will perform approximate company-name searches.
For example, the search field has the ID searchInput. JavaScript will use that ID to read what the user types.
4. Interface design
The new interface uses a light professional theme with purple accents.
15
The page includes:
1. Header: FileSure branding and Company Directory label.
2. Hero section: Clear heading explaining the purpose of the application.
3. Search panel: Large search field with a Clear control.
4. Filters: Registered state and company status.
5. Results section: Company result area with an initial search prompt.
6. Information note: Explains that records come from the supplied directory dataset.
7. Footer: Simple FileSure branding.
The company cards are also styled in advance, including CIN, status badge, state, incorporation date, capital and previous name. They will be populated in the next stage.
5. Download your complete Stage 1 files
index.html

Complete page structure
Ready
Download index.html
style.css

Complete responsive styling
Ready
Download style.css
Both files together

ZIP containing the FileSure folder
Download Stage 1 project ZIP
6. Run the interface using VS Code Live Server
Follow these steps:

Step 1. Create a folder named FileSure on your computer.

Step 2. Download both files and place them inside that folder.

Step 3. Open VS Code and select:

File → Open Folder → FileSure

Step 4. Install the Live Server extension if you haven't already.
Step 5. Open index.html, right-click and select Open with Live Server.

Your browser should open the FileSure interface, usually at an address similar to:

http://127.0.0.1:5500/index.html

You should see the complete interface with the search field, two filters and the initial results message.
7. Stage 1 testing checklist
Before we move forward, check these items:
Stage 1 verification
0/11
[ ] FileSure logo and header appear correctly.
[ ] Hero heading and description are visible.
[ ] Search input is properly aligned.
[ ] Clear button is visible.
[ ] State dropdown is visible.
[ ] Company status dropdown is visible.
[ ] Company results section appears.
[ ] Initial search message is displayed.
[ ] Footer appears correctly.
[ ] No horizontal scrolling on mobile.
[ ] No missing CSS or font-loading errors that break the layout.
Important: At this stage, the search and filter controls are only interface elements. They are not connected to the CSV yet. That is intentional.

Once you have opened the website in Live Server, check the layout on your laptop and mobile-sized browser window. Tell me whether Stage 1 is working correctly, and then we will proceed to CSV integration and search functionality without unnecessarily changing this design.
If you want, I can:
- Describe the contents and purpose of Stage 1 project ZIP
- Explain how to use or deploy the Stage 1 project from the ZIP
- List potential next stages after Stage 1 project ZIP download
index.htmlstyle.cssfilesure-stage1.zip
