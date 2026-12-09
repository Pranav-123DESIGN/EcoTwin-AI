import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.database import Base
# Ensure all ORM models are registered on Base before create_all
import app.models.user  # noqa: F401
import app.models.digital_twin  # noqa: F401
import app.models.learning  # noqa: F401
import app.models.games  # noqa: F401
import app.models.quiz  # noqa: F401
import app.models.activities  # noqa: F401
import app.models.challenges  # noqa: F401
import app.models.gamification  # noqa: F401
import app.models.mentor  # noqa: F401

from app.models.user import User
from app.models.digital_twin import DigitalTwin
from app.models.gamification import Badge, StudentBadge
from app.models.learning import Topic, Module, LessonCompletion
from app.models.quiz import QuizAttempt
from app.models.activities import RealActivity
from app.services.gamification_service import GamificationService


@pytest.fixture
def db_session():
    """Provide an isolated in-memory SQLite session so live DB is never touched."""
    engine = create_engine("sqlite:///:memory:", connect_args={"check_same_thread": False})
    Base.metadata.create_all(bind=engine)
    TestingSession = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    session = TestingSession()
    try:
        yield session
    finally:
        session.close()
        engine.dispose()


@pytest.fixture
def seeded_student(db_session):
    """Create a student, digital twin, topics, and all standard badges."""
    student = User(
        name="Test Student",
        email="gamification.test@ecotwin.ai",
        password_hash="hashed",
        role="student",
    )
    db_session.add(student)
    db_session.commit()
    db_session.refresh(student)

    twin = DigitalTwin(
        student_id=student.id,
        points=0,
        level=1,
        consistency_score=40.0,
        knowledge_json={
            "Waste Management": 40.0,
            "Water Conservation": 40.0,
            "Energy Conservation": 40.0,
            "Climate Change": 40.0,
            "Biodiversity": 40.0,
        },
    )
    db_session.add(twin)

    topics = {}
    for name in [
        "Waste Management",
        "Water Conservation",
        "Energy Conservation",
        "Climate Change",
        "Biodiversity",
    ]:
        topic = Topic(name=name)
        db_session.add(topic)
        topics[name] = topic

    badge_defs = [
        ("Waste Warrior", "waste_warrior"),
        ("Water Guardian", "water_guardian"),
        ("Energy Saver", "energy_saver"),
        ("Climate Pioneer", "climate_pioneer"),
        ("Biodiversity Champion", "biodiversity_champion"),
        ("Quiz Master", "quiz_master"),
        ("Eco Activist", "eco_activist"),
        ("5-Day Streak", "streak_5"),
    ]
    badges = {}
    for name, rule_key in badge_defs:
        badge = Badge(name=name, description=f"Desc for {name}", rule_key=rule_key)
        db_session.add(badge)
        badges[rule_key] = badge

    db_session.commit()
    return student, twin, topics, badges


@pytest.mark.parametrize(
    "points,expected_level",
    [
        (0, 1),
        (100, 1),
        (101, 2),
        (300, 2),
        (301, 3),
        (700, 3),
        (701, 4),
        (1200, 4),
        (1201, 5),
        (999999, 5),
        (1500000, 5),
    ],
)
def test_calculate_level_boundaries(points, expected_level):
    """Verify level calculation across all threshold boundaries and fallback."""
    assert GamificationService.calculate_level(points) == expected_level


def test_award_points_missing_twin(db_session):
    """award_points returns 0 when the student has no DigitalTwin."""
    assert GamificationService.award_points(db_session, student_id=9999, points_to_add=50) == 0


def test_award_points_updates_points_level_and_handles_none(db_session, seeded_student):
    """award_points handles None initial points, updates level, and persists to DB."""
    student, twin, _, _ = seeded_student
    twin.points = None
    db_session.commit()

    updated = GamificationService.award_points(db_session, student.id, 150)
    db_session.refresh(twin)

    assert updated == 150
    assert twin.points == 150
    assert twin.level == 2


def test_evaluate_badges_missing_twin(db_session):
    """evaluate_badges returns [] when the student has no DigitalTwin."""
    assert GamificationService.evaluate_badges(db_session, student_id=9999) == []


def test_evaluate_badges_skips_already_earned(db_session, seeded_student):
    """Already unlocked badges must not be duplicated or returned again."""
    student, twin, _, badges = seeded_student
    twin.consistency_score = 85.0
    db_session.add(StudentBadge(student_id=student.id, badge_id=badges["streak_5"].id))
    db_session.commit()

    newly_earned = GamificationService.evaluate_badges(db_session, student.id)
    assert [b.rule_key for b in newly_earned] == []
    count = (
        db_session.query(StudentBadge)
        .filter(
            StudentBadge.student_id == student.id,
            StudentBadge.badge_id == badges["streak_5"].id,
        )
        .count()
    )
    assert count == 1


def test_evaluate_badges_quiz_master_threshold(db_session, seeded_student):
    """quiz_master unlocks only with >= 3 QuizAttempts scoring >= 90.0."""
    student, _, topics, _ = seeded_student
    topic_id = topics["Waste Management"].id

    # 2 qualifying quizzes + 1 below threshold -> should NOT unlock
    for score in [90.0, 95.0, 89.9]:
        db_session.add(
            QuizAttempt(
                student_id=student.id,
                topic_id=topic_id,
                question_ids=[1],
                answers_json={"1": "A"},
                score=score,
            )
        )
    db_session.commit()
    assert GamificationService.evaluate_badges(db_session, student.id) == []

    # 3rd qualifying quiz -> unlocks quiz_master
    db_session.add(
        QuizAttempt(
            student_id=student.id,
            topic_id=topic_id,
            question_ids=[2],
            answers_json={"2": "B"},
            score=100.0,
        )
    )
    db_session.commit()

    earned = GamificationService.evaluate_badges(db_session, student.id)
    assert [b.rule_key for b in earned] == ["quiz_master"]


def test_evaluate_badges_eco_activist_threshold(db_session, seeded_student):
    """eco_activist unlocks only with >= 5 approved RealActivity records."""
    student, _, topics, _ = seeded_student
    topic_id = topics["Water Conservation"].id

    # 4 approved + 2 pending -> should NOT unlock
    for i in range(4):
        db_session.add(
            RealActivity(
                student_id=student.id,
                topic_id=topic_id,
                description=f"Approved {i}",
                status="approved",
            )
        )
    for i in range(2):
        db_session.add(
            RealActivity(
                student_id=student.id,
                topic_id=topic_id,
                description=f"Pending {i}",
                status="pending",
            )
        )
    db_session.commit()
    assert GamificationService.evaluate_badges(db_session, student.id) == []

    # 5th approved -> unlocks eco_activist
    db_session.add(
        RealActivity(
            student_id=student.id,
            topic_id=topic_id,
            description="Approved 5",
            status="approved",
        )
    )
    db_session.commit()

    earned = GamificationService.evaluate_badges(db_session, student.id)
    assert [b.rule_key for b in earned] == ["eco_activist"]


def test_evaluate_badges_streak_5(db_session, seeded_student):
    """streak_5 unlocks when consistency_score >= 70."""
    student, twin, _, _ = seeded_student

    twin.consistency_score = 69.9
    db_session.commit()
    assert GamificationService.evaluate_badges(db_session, student.id) == []

    twin.consistency_score = 70.0
    db_session.commit()
    earned = GamificationService.evaluate_badges(db_session, student.id)
    assert [b.rule_key for b in earned] == ["streak_5"]


@pytest.mark.parametrize(
    "rule_key,topic_name",
    [
        ("waste_warrior", "Waste Management"),
        ("water_guardian", "Water Conservation"),
        ("energy_saver", "Energy Conservation"),
        ("climate_pioneer", "Climate Change"),
        ("biodiversity_champion", "Biodiversity"),
    ],
)
def test_evaluate_badges_topic_unlocks_by_mastery(db_session, seeded_student, rule_key, topic_name):
    """Topic badge unlocks when knowledge_json[topic_name] >= 75.0."""
    student, twin, _, _ = seeded_student
    twin.knowledge_json = {**twin.knowledge_json, topic_name: 75.0}
    db_session.commit()

    earned = GamificationService.evaluate_badges(db_session, student.id)
    assert [b.rule_key for b in earned] == [rule_key]


def test_evaluate_badges_topic_unlocks_by_lesson_and_quiz(db_session, seeded_student):
    """Topic badge unlocks with LessonCompletion + QuizAttempt even when mastery < 75%."""
    student, twin, topics, _ = seeded_student
    topic = topics["Energy Conservation"]

    module = Module(topic_id=topic.id, title="Phantom Loads", content_text="Content")
    db_session.add(module)
    db_session.commit()
    db_session.refresh(module)

    # Lesson alone is insufficient
    db_session.add(LessonCompletion(student_id=student.id, module_id=module.id))
    db_session.commit()
    assert GamificationService.evaluate_badges(db_session, student.id) == []

    # Adding QuizAttempt for the same topic unlocks energy_saver
    db_session.add(
        QuizAttempt(
            student_id=student.id,
            topic_id=topic.id,
            question_ids=[1],
            answers_json={"1": "A"},
            score=60.0,
        )
    )
    db_session.commit()

    earned = GamificationService.evaluate_badges(db_session, student.id)
    assert [b.rule_key for b in earned] == ["energy_saver"]


def test_award_points_triggers_badge_evaluation(db_session, seeded_student):
    """award_points triggers evaluate_badges and unlocks eligible badges."""
    student, twin, _, _ = seeded_student
    twin.consistency_score = 75.0
    db_session.commit()

    GamificationService.award_points(db_session, student.id, 25)

    unlocked = db_session.query(StudentBadge).filter(StudentBadge.student_id == student.id).all()
    assert len(unlocked) == 1

