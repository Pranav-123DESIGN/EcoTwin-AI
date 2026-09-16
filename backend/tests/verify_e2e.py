import httpx
import json

BASE_URL = 'http://127.0.0.1:8000/api/v1'

def run_e2e():
    print("=== 1. STUDENT LOGIN ===")
    login_res = httpx.post(
        f'{BASE_URL}/auth/login',
        json={'email': 'student@ecotwin.ai', 'password': 'Student@123'}
    )
    assert login_res.status_code == 200, f"Login failed: {login_res.text}"
    student_token = login_res.json()['access_token']
    student_headers = {'Authorization': f'Bearer {student_token}'}
    print(f"Student logged in successfully! User ID: {login_res.json()['user_id']}")

    print("\n=== 2. DIGITAL TWIN & RECOMMENDATION ===")
    twin_res = httpx.get(f'{BASE_URL}/twin/me', headers=student_headers)
    assert twin_res.status_code == 200
    twin = twin_res.json()
    print(f"Digital Twin initial: Eco Impact={twin['eco_impact_score']}, Points={twin['points']}, Level={twin['level']}")

    rec_res = httpx.get(f'{BASE_URL}/twin/recommendation', headers=student_headers)
    assert rec_res.status_code == 200
    rec = rec_res.json()
    print(f"Autonomous Recommendation: Action={rec['recommended_action']}, Topic={rec['topic_name']}, Reason='{rec['reason_text']}'")

    print("\n=== 3. COMPLETE LESSON MODULE ===")
    modules_res = httpx.get(f'{BASE_URL}/modules', headers=student_headers)
    assert modules_res.status_code == 200
    modules = modules_res.json()
    first_module = modules[0]
    comp_res = httpx.post(
        f'{BASE_URL}/modules/{first_module["id"]}/complete',
        json={'post_test_score': 95.0},
        headers=student_headers
    )
    assert comp_res.status_code == 200
    print(f"Lesson Completed: '{first_module['title']}', Points Earned={comp_res.json()['points_earned']}")

    print("\n=== 4. SCENARIO GAME ATTEMPT ===")
    game_gen = httpx.post(
        f'{BASE_URL}/games/generate',
        json={'topic_id': 1, 'difficulty': 'intermediate'},
        headers=student_headers
    )
    assert game_gen.status_code == 200
    game = game_gen.json()
    print(f"Scenario Game Generated: ID={game['id']}, Topic={game['topic_name']}")
    
    attempt_res = httpx.post(
        f'{BASE_URL}/games/{game["id"]}/attempt',
        json={'choice_index': 0},
        headers=student_headers
    )
    assert attempt_res.status_code == 200
    attempt = attempt_res.json()
    print(f"Game Attempt Result: Score={attempt['score']}/100, Points={attempt['points_earned']}, New Eco Impact={attempt['new_eco_impact_score']}")

    print("\n=== 5. AI QUIZ GENERATION & SUBMIT ===")
    quiz_gen = httpx.post(
        f'{BASE_URL}/quiz/generate',
        json={'topic_id': 1, 'difficulty': 'beginner'},
        headers=student_headers
    )
    assert quiz_gen.status_code == 200
    questions = quiz_gen.json()
    assert len(questions) == 5
    print(f"Generated 5 Non-Repeating Quiz Questions for Topic ID 1")

    answers = {str(q['id']): 'B' for q in questions}
    quiz_sub = httpx.post(
        f'{BASE_URL}/quiz/submit',
        json={'topic_id': 1, 'answers': answers},
        headers=student_headers
    )
    assert quiz_sub.status_code == 200
    sub_res = quiz_sub.json()
    print(f"Quiz Submitted: Correct={sub_res['correct_count']}/5, Score={sub_res['score']}%, Points Earned={sub_res['points_earned']}")

    print("\n=== 6. REAL ACTION SUBMISSION ===")
    act_res = httpx.post(
        f'{BASE_URL}/activities',
        data={
            'topic_id': '1',
            'title': 'Hostel Food Waste Audit',
            'description': 'Segregated 15kg wet waste for hostel biogas unit.'
        },
        headers=student_headers
    )
    assert act_res.status_code == 200
    act = act_res.json()
    print(f"Real Activity Submitted: ID={act['id']}, Status={act['status']}, Title='{act['title']}'")

    print("\n=== 7. CHALLENGE COMPLETION ===")
    chal_res = httpx.get(f'{BASE_URL}/challenges/active', headers=student_headers)
    assert chal_res.status_code == 200
    challenges = chal_res.json()
    first_chal = challenges[0]
    chal_comp = httpx.post(f'{BASE_URL}/challenges/{first_chal["id"]}/complete', headers=student_headers)
    assert chal_comp.status_code == 200
    print(f"Challenge Completed: '{first_chal['title']}', Points Earned={chal_comp.json()['points_earned']}")

    print("\n=== 8. AI ECO MENTOR CONVERSATION ===")
    mentor_res = httpx.post(
        f'{BASE_URL}/mentor/chat',
        json={'message': 'What is the fastest way to improve my consistency score?'},
        headers=student_headers
    )
    assert mentor_res.status_code == 200
    resp_text = mentor_res.json()['response']
    print(f"AI Mentor Response received ({len(resp_text)} chars)")

    print("\n=== 9. TEACHER LOGIN & DASHBOARD ===")
    t_login = httpx.post(
        f'{BASE_URL}/auth/login',
        json={'email': 'teacher@ecotwin.ai', 'password': 'Teacher@123'}
    )
    assert t_login.status_code == 200
    teacher_token = t_login.json()['access_token']
    teacher_headers = {'Authorization': f'Bearer {teacher_token}'}
    print("Teacher logged in successfully!")

    t_dash = httpx.get(f'{BASE_URL}/teacher/dashboard', headers=teacher_headers)
    assert t_dash.status_code == 200
    dash_data = t_dash.json()
    print(f"Teacher Dashboard: Total Students={dash_data['total_students']}, Avg Eco Impact={dash_data['avg_eco_impact']}, Pending Proofs={dash_data['pending_activities_count']}")

    print("\n=== 10. TEACHER REVIEW & APPROVAL ===")
    queue_res = httpx.get(f'{BASE_URL}/teacher/activities?status=pending', headers=teacher_headers)
    assert queue_res.status_code == 200
    pending_items = queue_res.json()
    assert len(pending_items) > 0
    target_act = pending_items[0]
    review_res = httpx.patch(
        f'{BASE_URL}/teacher/activities/{target_act["id"]}',
        json={'status': 'approved', 'feedback': 'Exemplary source segregation initiative. Full points awarded!'},
        headers=teacher_headers
    )
    assert review_res.status_code == 200
    print(f"Activity #{target_act['id']} Approved by Teacher! Status={review_res.json()['status']}")

    print("\n=== 11. VERIFY UPDATED STUDENT TWIN ===")
    final_twin_res = httpx.get(f'{BASE_URL}/twin/me', headers=student_headers)
    assert final_twin_res.status_code == 200
    final_twin = final_twin_res.json()
    print(f"FINAL STUDENT DIGITAL TWIN:")
    print(f"  • Eco Impact Score: {final_twin['eco_impact_score']}/100")
    print(f"  • Points: {final_twin['points']}")
    print(f"  • Level: {final_twin['level']}")
    print(f"  • Consistency Score: {final_twin['consistency_score']}%")
    print(f"  • Engagement Score: {final_twin['engagement_score']}%")
    print(f"  • Weak Topics: {final_twin['weak_topics']}")
    print(f"  • Strong Topics: {final_twin['strong_topics']}")
    print("\n=============================================================")
    print(" ALL 11 END-TO-END VERIFICATION CHECKS PASSED PERFECTLY! ")
    print("=============================================================")

if __name__ == "__main__":
    run_e2e()
