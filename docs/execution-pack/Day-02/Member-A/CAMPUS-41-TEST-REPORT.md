# CAMPUS-41: Club Discovery Test Report



## 1. Task Information



- **Jira Issue:** CAMPUS-41

- **Task:** Test club discovery functionality

- **Parent Epic:** CAMPUS-6 - Organization Discovery

- **Project:** CampusConnect

- **Role:** Member-A - Organization Discovery & Frontend



## 2. Automated Testing



Command executed:



```cmd

npm test

```



**Result: PASSED**



- Test suites: 7 passed

- Tests: 20 passed

- Failed tests: 0



## 3. Code Quality Checks



| Command | Result |

|---|---|

| `npm run typecheck` | PASSED |

| `npm run lint` | PASSED |

| `npm run build` | PASSED |



Production build completed successfully using Next.js 16.5.1.



## 4. Manual Testing



| No. | Test case | Expected result | Actual result |

|---|---|---|---|

| 1 | Search for Robotics | Show Robotics Club | PASSED |

| 2 | Select Technology category | Show Technology clubs | PASSED |

| 3 | Select Engineering department | Show Engineering clubs | PASSED |

| 4 | Select North Campus | Show North Campus clubs | PASSED |

| 5 | Search for Football123XYZ | Show no matching clubs | PASSED |



**Manual testing result: 5/5 passed.**



## 5. Test Environment



- Operating System: Windows 11

- Framework: Next.js 16.5.1

- Language: TypeScript

- Runtime: Node.js

- Browser: Microsoft Edge



## 6. Conclusion



The club discovery functionality was tested using automated and manual tests.



All 20 automated tests passed. TypeScript checking, ESLint, and the production build completed successfully. All 5 manual test cases passed.



**Overall result: PASSED.**



## 7. Remaining Work



- Commit and push the testing report.

- Create a pull request for review.

- Link the branch and pull request to Jira CAMPUS-41.

- Request review from Member-B.

- Update the Jira issue according to the team's workflow.
