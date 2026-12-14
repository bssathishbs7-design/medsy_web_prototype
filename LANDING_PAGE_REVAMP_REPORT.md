# Landing Page Revamp Cleanup Report

## Scope

This report identifies the main files involved in rebuilding the current Medsy landing page from scratch and lists which files should be rewritten, conditionally removed, or kept.

The current landing page hero shown in the reference screenshot is implemented primarily in `app/page.js`, with its landing-page styles in `app/styles/scss/app.scss`.

## Primary Files To Rewrite

### `app/page.js`

This is the main home page file. It currently contains:

- Student vs institution landing page branching.
- The visible hero section with the copy:
  - `The Vision`
  - `Imagine a Personal Ai tutor for Every Medico.`
  - `Start 7 days free trial today !`
- Landing page content arrays and section markup.
- Imports for multiple landing page components.

For a full revamp, this should be the primary file to replace or heavily simplify.

### `app/styles/scss/app.scss`

This stylesheet contains the main landing page styling, including:

- `.medsy-landing-page-main-container`
- `.landing-page-bootcamp-container`
- `.bootcamp-left-section`
- `.bootcamp-right-section`
- `.bootcamp-content-text`
- `.ai-tutor-text`
- `.medico-text`
- `.learning-free-btn`
- `.landing-page-explore-container`
- Mobile responsive styles for the same landing sections.

For a from-scratch redesign, the landing-specific sections in this file should be removed or replaced after the new page structure is implemented.

## Landing Page Components To Review For Removal

Only remove these files after the new `app/page.js` no longer imports them and a project search confirms they are not used elsewhere.

### JavaScript Components

- `app/components/landingPageTabs.js`
- `app/components/landingPageInstitutionComponent.js`
- `app/components/studentLearningCompanion.js`
- `app/components/collegeCardSlides.js`
- `app/components/aiDriveComponent.js`
- `app/components/studentRatingFeedbackComponent.js`
- `app/components/studentRatingContentComponent.js`
- `app/components/faqDetails.js`

### Matching SCSS Files

- `app/styles/scss/components/landingPageInstitutionComponent.scss`
- `app/styles/scss/components/studentLearningCompanion.scss`
- `app/styles/scss/components/collegeCardSlides.scss`
- `app/styles/scss/components/aiDriveComponent.scss`
- `app/styles/scss/components/studentRatingFeedbackComponent.scss`
- `app/styles/scss/components/studentRatingContentComponent.scss`

## Files Not Safe To Remove Yet

### `app/components/requestDemoPopup.js`

Do not remove this file during the landing page cleanup unless the request demo popup is intentionally being removed from the whole app.

It is currently used by:

- `app/common/commonFooter.js`
- `app/components/aiDriveComponent.js`

### `app/styles/scss/components/requestDemoPopup.scss`

Do not remove this stylesheet yet because it belongs to `requestDemoPopup.js`, which is shared outside the landing page.

## Shared Header And Tab Styles

The landing page tab component imports:

- `app/styles/scss/common/commonLandingPageHeader.scss`

This stylesheet also supports shared landing/header behavior. Do not delete it unless all pages using the common landing header are reviewed.

Related tab classes also appear in:

- `app/styles/scss/app.scss`
- `app/styles/scss/common/commonFooter.scss`
- `app/styles/scss/common/commonLandingPageHeader.scss`
- `app/styles/scss/components/courseDetailsContent.scss`

Because these class names are shared, remove only the landing-page-specific usage unless a full shared-header cleanup is planned.

## Recommended Cleanup Order

1. Rebuild `app/page.js` with the new landing page structure.
2. Remove unused imports from `app/page.js`.
3. Replace or remove obsolete landing-page styles in `app/styles/scss/app.scss`.
4. Search each old component name across the project.
5. Delete only files with no remaining imports/usages.
6. Run the build and fix any missing imports or orphaned style references.

## Verification Commands

Use these before deleting any component or SCSS file:

```bash
rg -n "landingPageTabs|LandingPageTabs|landingPageInstitutionComponent|LandingPageInstitutionComponent|studentLearningCompanion|StudentLearningCompanion|collegeCardSlides|CollegeCardSlides|aiDriveComponent|AiDriveComponent" app
```

```bash
rg -n "requestDemoPopup|RequestDemoPopup" app
```

Use this after cleanup:

```bash
npm run build
```

## Summary

The safe starting point is to rewrite `app/page.js` and landing-page-specific parts of `app/styles/scss/app.scss`. Component deletion should happen only after the new page no longer imports those components and search confirms they are unused elsewhere.
