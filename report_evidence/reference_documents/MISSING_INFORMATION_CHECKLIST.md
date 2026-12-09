# EcoTwin AI — Missing Information & Guide Confirmation Checklist

**Date:** October 31, 2026  
**Document Purpose:** Identify all unconfirmed parameters, institutional details, and academic requirements that require explicit confirmation from the Project Guide (**Ms. Vidya S. Yengur**) or Project Coordinators before finalizing the Phase-I report.

---

## 1. Verified Information (Confirmed via University Documents & Codebase)

| Parameter | Official Status | Confirmed Value | Source Document |
| :--- | :---: | :--- | :--- |
| **Project Title** | Confirmed | *AN AGENTIC AI-BASED GAMIFIED PERSONALIZED ENVIRONMENTAL EDUCATION PLATFORM* | Header Page Template & Review 1 PPT |
| **Short Project Name** | Confirmed | *EcoTwin AI* | Review 1 PPT & Source Code |
| **University** | Confirmed | *JSPM UNIVERSITY PUNE* | Header Template |
| **Department** | Confirmed | *Department of Computer Science and Engineering* | Header Template |
| **School** | Confirmed | *School of Computational Sciences* | Header Template |
| **Faculty** | Confirmed | *Faculty of Science and Technology* | Header Template |
| **Program** | Confirmed | *Bachelor of Technology in Computer Science & Engineering* | Header Template |
| **Semester / Year** | Confirmed | *Semester VII / Final Year B.Tech (2026–27)* | Header Template |
| **Course Code** | Confirmed | `CSE-230GCSB90` | Certificate Template |
| **Student 1 (TL)** | Confirmed | Mr. HINGE NARSINH SHIVAJI (PRN: 32458010061) | Header & Declaration Templates |
| **Student 2** | Confirmed | Mr. ALANE PREM DATTRAJ (PRN: 32458010002) | Header & Declaration Templates |
| **Student 3** | Confirmed | Mr. CHOTHAVE PRANAV GOVIND (PRN: 32458010026) | Header & Declaration Templates |
| **Student 4** | Confirmed | Mr. GILBILE KAIVALYA MADHUKAR (PRN: 32458010055) | Header & Declaration Templates |
| **Project Guide** | Confirmed | Ms. Vidya S. Yengur (Assistant Professor) | Header & Certificate Templates |
| **Dean, FST** | Confirmed | Prof. S. L. Lahudkar | Organization Document |
| **Director, SCOS** | Confirmed | Prof. G. A. Patil | Organization Document |
| **Program Coordinator** | Confirmed | Dr. A. W. Shaikh / Dr. W. A. Mir | Organization Document |
| **Project Coordinators** | Confirmed | Mr. S. S. Ragte, Ms. M. R. Adhav, Ms. P. R. Jamdade | Organization Document |

---

## 2. Items Requiring Guide / Department Confirmation

### A. Official Project Group ID Exact Wording
- **Found in Template:** `PROJECT GROUP ID: CSE_(A)L_12_ Scheme(A)`
- **Provided in Prompt:** `CSE_(A)L_12`
- **Question for Guide:** Should the title page explicitly include `_ Scheme(A)` in the Group ID line (`CSE_(A)L_12_ Scheme(A)`), or should it read strictly `CSE_(A)L_12`?

### B. Project Guide Title Prefix in Acknowledgments
- **Cover Page:** Lists *Ms. Vidya S. Yengur (Assistant Professor)*.
- **Acknowledgment Template:** Lists *Prof. Vidya S. Yengur*.
- **Question for Guide:** Confirm preferred salutation across the preliminary pages (*Prof. Vidya S. Yengur* vs. *Ms. Vidya S. Yengur*).

### C. Program Coordinator Signature Line
- The certificate template shows: `Dr. A. W. Shaikh/Dr. W. A. Mir (Program Coordinator)`.
- **Question for Guide:** Which specific coordinator will sign the physical Phase-I certificate: Dr. A. W. Shaikh, Dr. W. A. Mir, or both?

### D. Plagiarism & AI-Detection Tool Specificity
- The university circular states:
  - Similarity Report: `< 10%`
  - AI-Writing Report: `< 20%`
  - "Through university-approved Turnitin/iThenticate process."
- **Question for Guide:** Does the department mandate **Turnitin** specifically, or is **iThenticate** also acceptable? Will the guide run the report directly, or should the students submit via a university Turnitin classroom portal?

### E. Eco Impact Score Formula Normalization in Academic Text
- **Review 1 Presentation (Slide 12):** Lists weights:
  $$EIS = 0.30K + 0.20G + 0.20C + 0.20R + 0.10S$$
- **Backend Source Code (`scoring_service.py`):** Implements:
  $$EIS = 0.25K + 0.25G + 0.20C + 0.20R + 0.10S$$
  *(Where Knowledge and Game performance are balanced equally at 25% each).*
- **Question for Guide:** In Chapter 3 & Chapter 5, should we explain the transition from the preliminary Review 1 formula (0.30K + 0.20G) to the balanced implementation formula (0.25K + 0.25G) as an iterative algorithmic refinement? *(Recommended approach).*

---

## 3. Physical Submission Checklist (For Final Submission)

- [ ] Five (5) hardbound / comb-bound printed copies of the Phase-I Report (1 for each of the 4 group members + 1 for Department archive).
- [ ] Original signature of Project Guide on all 5 Certificate pages.
- [ ] Original signatures of Project Coordinators and Program Coordinator on all 5 Certificate pages.
- [ ] Original signatures of all four group members on the Declaration page.
- [ ] Official Plagiarism Certificate (Similarity Index `< 10%`).
- [ ] Official AI-Writing Report (AI score `< 20%`).
