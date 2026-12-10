# My Cycle test plan

## Manual smoke tests

- [ ] App opens and initializes the encrypted local database.
- [ ] Empty state appears when there are no period records.
- [ ] A period can be saved with a valid start date.
- [ ] An optional end date before the start date is rejected.
- [ ] Duplicate start dates are rejected.
- [ ] Daily log can be saved and reopened.
- [ ] A daily log can be updated for the same date.
- [ ] Calendar marks only recorded period dates.
- [ ] Insights do not show a prediction with insufficient history.
- [ ] Insights show a simple estimate after enough cycle history exists.
- [ ] Journal entry can be created and deleted.
- [ ] Export opens Android share sheet.
- [ ] Delete-all removes all period, log and journal rows.
- [ ] Data remains after closing and reopening the app.
- [ ] Test on at least two Android screen sizes.

## Date calculation cases

- [ ] Month boundary (Jan 31 to Feb 28).
- [ ] Leap year (Feb 28 to Feb 29).
- [ ] Year boundary (Dec 31 to Jan 1).
- [ ] Invalid dates and end date earlier than start date.
- [ ] Duplicate period start date.

## Privacy checks before release

- [ ] Confirm no health data is sent over the network.
- [ ] Confirm database file is encrypted in the installed native build.
- [ ] Confirm SecureStore key is not logged or exported.
- [ ] Review Android backup configuration.
- [ ] Do not use real personal health records in screenshots or demos.
