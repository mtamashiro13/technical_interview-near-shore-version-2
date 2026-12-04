
# Personal notes for the interviewers

## How I created the workflow for this case
I started thinking of every possible scenario that could happen, to create the tests with this in mind, using TDD approach.

**Basic situations:**
    1 - Full month rents, with or without a tenant, returning only the full rent amount and without rent rates
    2 - End date on due date, returning full rent amount for a non vacant storage
    3 - Full month rent, but with the due date on the 31st day, returning the correct last day of the month instead the 31st if it's february (on a leap or non leap year) or months with 30 days only
    4 - Due dates before the lease starts, switching the vacancy's value


**With rate changing:**
    5 - Full rents with window starting before AND after leasing, having the rent increased when not vacant anymore
    6 - Proportional rents with window starting before AND after leasing, increasing it when not vacant too
    7 - Vacant units having it's rent decreased until lease begins
    8 - Rented units with constant monthly price, then becoming vacant and after some time, start decreasing
    9 - Rented units with it's value increasing in different time frequencies

Based on that situations, I started one by one improving the function and creating it's helpers to complete the task, step by step, without letting any scenario out of reach. 

### Provided helpers
- **`calculateNewMonthlyRent`** was used whitout changes
- **`isLeapYear`** was not used or changed because the last day comes from the JS function `new Date(y, month + 1, 0)` that handles with the leap years correctly

### Other helpers
I created other functions so the code can be more readable from another dev, and to manage it if needed.
I also created the utils directory and currency file instead of inside the `StorageRent.ts` file because as it's a more common function to be used on other product rules or functions, it could be exported to keep the code cleaner and without recoding the same lines over and over