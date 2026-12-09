import asyncio
import json
import urllib.request
from playwright.async_api import async_playwright

FE_URL = "http://localhost:5173"
BE_URL = "http://127.0.0.1:8000/api/v1"

async def test_learning_modules_flow():
    test_results = {}
    
    # Reset completion for Module 6 for fresh test
    from urllib.request import Request, urlopen
    token_req = Request(
        f"{BE_URL}/auth/login",
        data=json.dumps({"email": "student@1gmail.com", "password": "12345678"}).encode(),
        headers={"Content-Type": "application/json"},
        method="POST"
    )
    with urlopen(token_req) as r:
        token = json.loads(r.read().decode())["access_token"]
        
    twin_req = Request(f"{BE_URL}/twin/me", headers={"Authorization": f"Bearer {token}"})
    with urlopen(twin_req) as r:
        twin_before = json.loads(r.read().decode())
        pts_before = twin_before["points"]
        k_before = twin_before["k_score"]
        energy_k_before = twin_before["knowledge_json"].get("Energy Conservation", 0.0)
    
    test_results["initial_points"] = pts_before
    test_results["initial_k_score"] = k_before
    test_results["initial_energy_k"] = energy_k_before

    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        ctx = await browser.new_context(viewport={"width": 1440, "height": 900})
        page = await ctx.new_page()

        # Step 1: Login
        await page.goto(f"{FE_URL}/login", wait_until="networkidle")
        await page.click("button:has-text('Sign In to Student Twin')")
        await page.wait_for_url("**/dashboard", timeout=12000)
        await page.wait_for_timeout(1000)

        # Step 2: Navigate to Learning Modules via /learn
        await page.goto(f"{FE_URL}/learn", wait_until="networkidle")
        test_results["modules_page_loaded"] = "Curated Environmental Modules" in await page.content()

        # Step 3: Test Topic Filtering (Click "Energy Conservation")
        await page.click("button:has-text('Energy Conservation')")
        await page.wait_for_timeout(800)
        energy_modules_text = await page.content()
        test_results["topic_filter_works"] = (
            "Vampire Power" in energy_modules_text and 
            "Passive Solar" in energy_modules_text and
            "Solid Waste" not in energy_modules_text
        )

        # Step 4: Open Lesson Modal on Module 6 ("Passive Solar Architecture & Heat Pumps")
        card = page.locator("div.rounded-3xl:has-text('Passive Solar Architecture')").first
        await card.locator("button:has-text('Open Lesson')").click()
        await page.wait_for_timeout(800)

        modal_text = await page.content()
        test_results["modal_opened_correct_lesson"] = (
            "Passive Solar Architecture & Heat Pumps" in modal_text and
            "AI Takeaways" in modal_text and
            "Complete & Earn 10 Pts" in modal_text
        )

        # Step 5: Click "Complete & Earn 10 Pts"
        complete_btn = page.locator("button:has-text('Complete & Earn 10 Pts')")
        await complete_btn.click()
        
        # Verify button becomes disabled / shows loading or completed state
        await page.wait_for_timeout(2000)
        updated_btn = page.locator("button:has-text('Lesson Completed')")
        test_results["modal_shows_lesson_completed"] = await updated_btn.is_visible()

        # Step 6: Close Modal and Verify Card in Grid updates to "Completed"
        await page.click("button:has(svg.lucide-x)")
        await page.wait_for_timeout(600)
        card_badge_text = await card.text_content()
        test_results["card_marked_completed_in_grid"] = ("Completed" in card_badge_text and "Review Lesson" in card_badge_text)

        # Step 7: Test Duplicate Prevention - Reopen Lesson Modal
        await card.locator("button:has-text('Review Lesson')").click()
        await page.wait_for_timeout(600)
        modal_complete_btn = page.locator("button:has-text('Lesson Completed')")
        test_results["reopened_modal_button_disabled"] = await modal_complete_btn.is_disabled()
        await page.click("button:has(svg.lucide-x)")

        # Step 8: Verify Student Dashboard Telemetry
        await page.goto(f"{FE_URL}/dashboard", wait_until="networkidle")
        await page.wait_for_timeout(1000)
        dashboard_text = await page.content()
        test_results["dashboard_loaded_updated_twin"] = "Welcome back, Aria" in dashboard_text

        # Step 9: Verify persistence after Refresh
        await page.reload(wait_until="networkidle")
        await page.wait_for_timeout(1000)
        dashboard_reloaded_text = await page.content()
        test_results["dashboard_persists_after_reload"] = "Welcome back, Aria" in dashboard_reloaded_text

        # Step 10: Verify backend database values
        with urlopen(twin_req) as r:
            twin_after = json.loads(r.read().decode())
            pts_after = twin_after["points"]
            k_after = twin_after["k_score"]
            energy_k_after = twin_after["knowledge_json"].get("Energy Conservation", 0.0)

        test_results["backend_points_incremented_exactly_10"] = (pts_after == pts_before + 10)
        test_results["points_delta"] = pts_after - pts_before
        test_results["k_score_updated"] = (k_after != k_before)
        test_results["energy_k_score_updated"] = (energy_k_after != energy_k_before)
        test_results["energy_k_delta"] = round(energy_k_after - energy_k_before, 2)

        # Step 11: Duplicate call test against backend API to verify duplicate points blocked
        comp_again_req = Request(
            f"{BE_URL}/modules/6/complete",
            data=json.dumps({"post_test_score": 95.0}).encode(),
            headers={"Content-Type": "application/json", "Authorization": f"Bearer {token}"},
            method="POST"
        )
        with urlopen(comp_again_req) as r:
            dup_res = json.loads(r.read().decode())
            test_results["backend_duplicate_points_awarded"] = dup_res["points_earned"]
            test_results["duplicate_protection_verified"] = (dup_res["points_earned"] == 0)

        # Step 12: Logout and Re-login verification (Student 1)
        await page.click("button[title='Log Out']")
        await page.wait_for_timeout(1000)
        test_results["logout_redirect_to_login"] = page.url.endswith("/login")

        # Step 13: Verify Student 2 isolation
        token_req_s2 = Request(
            f"{BE_URL}/auth/login",
            data=json.dumps({"email": "pranav.chothave@1gmail.com", "password": "faculty1234"}).encode(),
            headers={"Content-Type": "application/json"},
            method="POST"
        )
        try:
            with urlopen(token_req_s2) as r:
                t2 = json.loads(r.read().decode())["access_token"]
            mods_s2_req = Request(f"{BE_URL}/modules", headers={"Authorization": f"Bearer {t2}"})
            with urlopen(mods_s2_req) as r:
                mods_s2 = json.loads(r.read().decode())
                mod6_s2 = next(m for m in mods_s2 if m["id"] == 6)
                test_results["student2_module6_unaffected"] = (mod6_s2["completed"] == False)
        except Exception as e:
            test_results["student2_module6_unaffected"] = False

        await ctx.close()
        await browser.close()

    print(json.dumps(test_results, indent=2))

if __name__ == "__main__":
    asyncio.run(test_learning_modules_flow())
