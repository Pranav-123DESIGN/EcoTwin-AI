import requests

login_res = requests.post('http://127.0.0.1:8000/api/v1/auth/login', json={'email': 'student@ecotwin.ai', 'password': 'Student@123'})
token = login_res.json()['access_token']
headers = {'Authorization': f'Bearer {token}'}

topics_res = requests.get('http://127.0.0.1:8000/api/v1/topics', headers=headers)
topics = topics_res.json()
print(f'Total Topics Found: {len(topics)}')

all_passed = True
for topic in topics:
    topic_id = topic['id']
    topic_name = topic['name']
    for diff in ['beginner', 'intermediate', 'advanced']:
        url = f'http://127.0.0.1:8000/api/v1/games/round?topic_id={topic_id}&difficulty={diff}'
        res = requests.get(url, headers=headers)
        if res.status_code != 200:
            print(f'FAILED {topic_name} [{diff}]: HTTP {res.status_code}')
            all_passed = False
            continue
        data = res.json()
        q_count = data['total_questions']
        questions = data['questions']
        all_4_opts = all(len(q['options']) == 4 for q in questions)
        all_have_correct = all(q['correct_option'] in ['A', 'B', 'C', 'D'] for q in questions)
        all_have_expl = all(len(q.get('explanation', '')) > 15 for q in questions)
        status = 'PASS' if (q_count == 10 and len(questions) == 10 and all_4_opts and all_have_correct and all_have_expl) else 'FAIL'
        print(f'{topic_name:22} | {diff:12} | {status} | count={len(questions)} | 4-options={all_4_opts} | correct_valid={all_have_correct}')
        if status != 'PASS':
            all_passed = False

print(f'\nAll 5 Subjects x 3 Difficulties Scenario Verification: {"PASSED" if all_passed else "FAILED"}')

# Test Submitting Round with deliberate mistakes to verify precision mistake feedback
round_data = requests.get('http://127.0.0.1:8000/api/v1/games/round?topic_id=1&difficulty=intermediate', headers=headers).json()
deliberate_answers = []
for idx, q in enumerate(round_data['questions']):
    # Alternate correct and incorrect
    if idx % 2 == 0:
        ans = q['correct_option']
    else:
        # Pick an incorrect option
        wrong_opts = [opt for opt in ['A', 'B', 'C', 'D'] if opt != q['correct_option']]
        ans = wrong_opts[0]
    deliberate_answers.append({'game_id': q['id'], 'selected_option': ans})

sub_res = requests.post('http://127.0.0.1:8000/api/v1/games/submit-round', json={
    'topic_id': 1,
    'difficulty': 'intermediate',
    'answers': deliberate_answers
}, headers=headers)

sub_data = sub_res.json()
print('\n--- Round Submission & Mistake Review Verification ---')
print(f'Total Questions Evaluated: {sub_data["total_questions"]}')
print(f'Correct Count: {sub_data["correct_count"]}')
print(f'Mistakes Count: {sub_data["mistakes_count"]}')
print(f'Score Percentage: {sub_data["score_percentage"]}%')
print(f'Points Earned: +{sub_data["points_earned"]} Pts')
print(f'Updated Eco Impact Score: {sub_data["new_eco_impact_score"]}')
print(f'Passed Flag: {sub_data["passed"]}')

mistakes = [r for r in sub_data['review'] if not r['is_correct']]
print(f'Total Mistakes in Review: {len(mistakes)}')
if mistakes:
    sample_m = mistakes[0]
    print(f'Sample Mistake Dilemma: {sample_m["scenario_text"][:50]}...')
    print(f'Selected: {sample_m["selected_option"]} | Correct: {sample_m["correct_option"]}')
    print(f'Precision Explanation: {sample_m["explanation"][:80]}...')

