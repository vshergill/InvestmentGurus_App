# Refinement Refactor: Mandatory Sign-In, Navigation & UI Polishing

## Goals
1. **Mandatory Sign-In for Custom Search**: Users must be authenticated before they can search for a custom ticker.
2. **Navigation Exposure**: "Pricing" should be always visible in the navigation bar.
3. **Professional Teaser UI**: The "Unlock Full Report" overlay in `AnalysisDisplay.tsx` should be more prominently "embedded" and visible without deep scrolling.

## Proposed Changes

### 1. Mandatory Sign-In Control (`Home.tsx` & `SearchInput.tsx`)
- **[MODIFY] [Home.tsx](file:///c:/Users/vsher/Downloads/InvestmentGurus_App/components/Home.tsx)**:
    - Update `handleSearch` to check `isSignedIn` first.
    - If `!isSignedIn`, trigger the Paywall Modal or a specific Sign-In prompt instead of proceeding with analysis.
- **[MODIFY] [SearchInput.tsx](file:///c:/Users/vsher/Downloads/InvestmentGurus_App/components/SearchInput.tsx)**:
    - Add a visual indicator (tooltip or badge) if the user is not signed in to clarify that search is restricted to members.

### 2. Navigation Enhancement (`Navbar.tsx`)
- **[MODIFY] [Navbar.tsx](file:///c:/Users/vsher/Downloads/InvestmentGurus_App/components/Navbar.tsx)**:
    - Add a permanent `<Link to="/pricing">Pricing</Link>` item to the navigation links, regardless of auth status.

### 3. Professional Teaser Overlay (`AnalysisDisplay.tsx`)
- **[MODIFY] [AnalysisDisplay.tsx](file:///c:/Users/vsher/Downloads/InvestmentGurus_App/components/AnalysisDisplay.tsx)**:
    - Adjust the absolute positioning of the "Unlock" overlay.
    - Start the "blur" earlier or adjust the layout so the "Unlock" CTA is visible on the first viewport when a teaser report loads.
    - Enhance the design of the overlay to feel more like a "structural gate" rather than a floating box.

## Verification Plan
- **Automated Tests**: Use the browser subagent to:
    - Verify that searching while logged out triggers a sign-in wall.
    - Verify "Pricing" link exists in the navbar.
    - Verify the "Unlock" CTA is visible without scrolling on a teaser report.
    
