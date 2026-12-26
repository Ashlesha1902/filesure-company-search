
1. Actual CSV analysis
Total records
600
Companies
Columns
7
All expected fields
Registration IDs
600
All unique
2. Dataset structure
Your CSV contains these seven columns:
Column	Data type	Purpose
company_number	String	Unique registration number
name	String	Current company name
old_name	String	Previous company name
state	String	Registered state
incorporated	Date	Incorporation date
status	String	Company status
paid_up_capital_inr	Integer	Paid-up capital in INR
Although dates and capital are represented as text in the CSV, we can convert them into appropriate types when processing the data.
3. Missing values analysis
No critical missing data
Column	Missing records
company_number	0
name	0
old_name	510
state	0
incorporated	0
status	0
paid_up_capital_inr	0
Important observation: 510 companies don't have a previous company name. Only 90 records contain an old name.

This is normal for our project. We must ensure that companies without previous names are still searchable and don't generate errors.
4. Duplicate analysis
This is particularly important for the search functionality.
Check	Result
Duplicate registration numbers	0
Duplicate complete records	0
Unique current company names	424
Current names appearing multiple times	132
Records belonging to repeated-name groups	308
For example, the name Manthan Logistics Private Limited appears five times.

These records have different registration numbers, states, incorporation dates and capital values.
Example from your actual CSV
Registration number	State
U16488TG1997PTC100685	Telangana
U41667KA1994PTC104110	Karnataka
U36240MH2012PTC125756	Maharashtra
U10578RJ2006PTC147813	Rajasthan
U98736TG2000PTC157129	Telangana
All five records have the same current company name.
My recommendation: Never identify a company using its name alone. Use the company registration number as its unique identifier and show state, status and incorporation date in search results.
5. States and company statuses
Your dataset contains 10 states.
State	Companies
Uttar Pradesh	70
Delhi	70
Gujarat	67
Rajasthan	65
Karnataka	62
Maharashtra	60
West Bengal	57
Tamil Nadu	52
Kerala	52
Telangana	45
Total	600
Your dataset contains four company statuses.
Distribution of company statuses in the supplied CSV.
090180270360ActiveAmalgamatedStrike OffUnder Liquidation
These four values can directly populate the status filter.
6. Date and capital validation
Validation	Result
Earliest incorporation	5 January 1985
Latest incorporation	17 December 2024
Invalid dates	0
Invalid capital values	0
Negative capital values	0
Minimum capital	₹2,00,000
Maximum capital	₹4,99,00,000
All registration numbers also follow a consistent 21-character alphanumeric format.
7. Potential data issues and how we'll handle them
There are four important considerations:

1. Repeated company names

We need to display multiple matching companies instead of assuming that the first result is correct.

2. Missing previous names

We should exclude blank old names from the search index rather than treating blank values as searchable text.

3. Previous names matching current names

There are 29 exact name overlaps between the current-name and previous-name fields. Our search logic must handle these without accidentally displaying duplicate records.

4. Repeated previous names

Some old names also occur against multiple records. Registration numbers will help distinguish these companies.
8. My proposed project architecture
Based on the actual dataset, I recommend the following:
Original companies.csv

600 supplied company records
JavaScript data processing

Normalisation, missing-value handling and search indexing
Fuse.js fuzzy search

Current name, old name and registration number
Filters and result ranking

State + company status + search query
Responsive Company Search Website

HTML + CSS + JavaScript
Proposed technology
Technology	Why we'll use it
HTML	Website structure
CSS	Professional responsive design
JavaScript	Search and filtering
Fuse.js	Fuzzy search
GitHub	Source code repository
Vercel	Free website deployment
No backend or database is necessary for this 600-record dataset.
Stage 1 completion
Dataset inspection completed
We have verified that:
- The CSV contains exactly 600 records.
- All seven required fields are present.
- Registration numbers are unique.
- Dates and capital values are valid.
- Missing old names are expected.
- Repeated company names require careful result identification.
My recommendation: Keep the original CSV unchanged and use it as the source of truth.
Next stage
Once you confirm, we'll move to Stage 2 – Project setup and folder structure.

I'll guide you through creating the project in VS Code, placing the CSV correctly, and preparing the files. We won't write the search functionality until the basic setup is tested.

Have you completed Stage 1 and are you ready for Stage 2?
If you want, I can:
- Explain differences between company statuses shown in the bar chart
- Provide implications for business strategy based on company status distribution
- Suggest ways to update or expand the dataset to track company status trends
