from datetime import datetime, date, timedelta
from app.database import SessionLocal
from app.models.user import User
from app.models.digital_twin import DigitalTwin
from app.models.learning import Topic, Module
from app.models.gamification import Badge
from app.models.challenges import Challenge
from app.core.security import get_password_hash

TOPICS_DATA = [
    "Waste Management",
    "Water Conservation",
    "Energy Conservation",
    "Climate Change",
    "Biodiversity"
]

MODULES_DATA = [
    # Waste Management
    {
        "topic": "Waste Management",
        "title": "Solid Waste Segregation & The 5 R's",
        "difficulty": "beginner",
        "content_text": """Effective waste management starts with segregation at source. 
The 5 R's principle forms the foundation of modern circular waste systems:
1. Refuse: Say no to unnecessary single-use items like disposable plastics and redundant flyers.
2. Reduce: Decrease the amount of material consumed in daily life.
3. Reuse: Extend product lifespan through repair, repurposing, and multi-use containers.
4. Repurpose: Upcycle items that can no longer serve their original function into garden planters, insulation, or crafts.
5. Recycle: Process segregated glass, paper, aluminum, and designated polymers into new materials.

Segregation color standards:
• Green Bin: Biodegradable wet waste (food scraps, peels, yard waste) destined for composting.
• Blue Bin: Dry recyclables (clean paper, plastic packaging, glass containers, clean tins).
• Red Bin: Domestic hazardous waste (batteries, electronic scraps, expired medicines).""",
        "ai_summary": "• Foundational waste segregation principles (Green/Blue/Red bins).\n• Core 5 R's hierarchy: Refuse, Reduce, Reuse, Repurpose, Recycle.\n• Eliminating landfill dependency through source-level classification.\n• Practical household guidelines to prevent toxic leachate."
    },
    {
        "topic": "Waste Management",
        "title": "Industrial Composting & E-Waste Recovery",
        "difficulty": "intermediate",
        "content_text": """Organic waste comprises over 50% of municipal trash. When buried in anaerobic landfills, it releases methane (CH4), a potent greenhouse gas. 
Composting provides a controlled aerobic decomposition process where thermophilic bacteria convert organic waste into nutrient-rich humus within 45 to 60 days.

Electronic Waste (E-Waste):
E-waste is the fastest-growing solid waste stream globally. Old smartphones, laptops, and circuit boards contain hazardous heavy metals like lead, mercury, and cadmium, alongside recoverable precious metals including gold, silver, and palladium. Certified urban mining facilities reclaim these rare elements, avoiding destructive virgin mining.""",
        "ai_summary": "• Aerobic composting prevents methane generation from anaerobic landfill decay.\n• Humus enriches soil microbial life and water retention.\n• E-waste hazards: lead, mercury, and cadmium bioaccumulation.\n• Urban mining recovers precious metals (gold, palladium) efficiently."
    },

    # Water Conservation
    {
        "topic": "Water Conservation",
        "title": "Rainwater Harvesting & Domestic Water Audits",
        "difficulty": "beginner",
        "content_text": """Freshwater accounts for less than 1% of total global water accessible to terrestrial life.
Rainwater Harvesting (RWH) captures precipitation from roof catchments and open surfaces:
• Collection Surface: Cleaned terrace catchments channel rainfall via PVC gutters.
• First Flush Device: Diverts initial dust and debris wash away from the main cistern.
• Filter Media: Sand, gravel, and charcoal layers clarify the runoff before it enters the storage tank or percolation pit for aquifer replenishment.

Domestic Water Audits:
Conducting a home water audit identifies hidden losses. An open bathroom faucet drains 8-12 liters every minute. Installing faucet aerators cuts flow by 50% without diminishing perceived pressure.""",
        "ai_summary": "• Rainwater harvesting components: Catchment, First-flush, and Filter media.\n• Aquifer replenishment reduces municipal reliance and prevents land subsidence.\n• Domestic water auditing uncovers silent pipe leaks and excessive faucet flow.\n• Faucet aerators and dual-flush valves reduce water usage by up to 50%."
    },
    {
        "topic": "Water Conservation",
        "title": "Greywater Recycling & Drip Irrigation Systems",
        "difficulty": "intermediate",
        "content_text": """Greywater constitutes all domestic wastewater originating from washing machines, showers, and washbasins, excluding toilet waste (blackwater).
Simple gravity reed beds and mechanical sand filters treat greywater on-site for immediate garden irrigation, cooling systems, and toilet flushing.

Precision Irrigation:
Traditional flood irrigation loses upwards of 60% of water through surface evaporation and deep runoff. Drip irrigation networks utilize micro-emitters placed directly along plant root zones, maintaining optimal soil moisture while cutting agricultural water demand by 70%.""",
        "ai_summary": "• Greywater accounts for 60-70% of residential wastewater.\n• Simple bio-filtration (reed beds) enables safe garden and non-potable reuse.\n• Drip irrigation delivers localized micro-doses directly to roots.\n• Drastic reduction in evapotranspiration and weed proliferation."
    },

    # Energy Conservation
    {
        "topic": "Energy Conservation",
        "title": "Vampire Power & LED Lighting Transition",
        "difficulty": "beginner",
        "content_text": """Phantom load or vampire power describes electricity continuously consumed by consumer electronics when left in standby mode.
Smart TVs, microwave clocks, set-top boxes, and gaming consoles continuously draw 5-15 Watts each. Together, standby loads represent 8-10% of standard household power consumption.
Solutions:
• Use smart power strips with master-slave cutoffs.
• Unplug laptop and smartphone chargers once charging reaches 80-90%.

Lighting Efficiency:
Solid-state Light Emitting Diodes (LEDs) convert up to 90% of energy directly into lumens, outperforming historical incandescent bulbs (which lose 90% of electricity as wasted heat) and CFLs.""",
        "ai_summary": "• Vampire loads account for 8-10% of household electrical waste.\n• Standby electronics draw continuous background power.\n• Smart power bars and active unplugging eliminate phantom draw.\n• LEDs consume 75% less electricity than incandescent alternatives."
    },
    {
        "topic": "Energy Conservation",
        "title": "Passive Solar Architecture & Heat Pumps",
        "difficulty": "intermediate",
        "content_text": """Passive building design harnesses climate, sun angles, and natural ventilation to heat and cool structures without mechanical energy:
• Thermal Mass: Thick rammed earth or brick walls absorb daytime solar heat and radiate warmth indoors during cool nights.
• Strategic Shading: Overhanging roof eaves block high summer sun while admitting low-angle winter sunlight.
• Cross-Ventilation: Openings oriented toward prevailing wind breezes eliminate the need for daytime mechanical air conditioning.

Heat Pump Technology:
Heat pumps move thermal energy from ambient air or ground soil rather than burning fuel, delivering coefficients of performance (COP) exceeding 3.5 (producing 3.5 units of heat for every 1 unit of electricity consumed).""",
        "ai_summary": "• Passive solar design minimizes heating and cooling energy via orientation.\n• High thermal mass buffers indoor temperature swings naturally.\n• Strategic shading prevents summer solar heat gain.\n• Heat pumps deliver ultra-high thermodynamic efficiency compared to resistive heaters."
    },

    # Climate Change
    {
        "topic": "Climate Change",
        "title": "The Greenhouse Effect & Carbon Footprint Calculation",
        "difficulty": "beginner",
        "content_text": """The natural greenhouse effect keeps Earth habitable at an average temperature of ~15°C. However, anthropogenic burning of fossil fuels has elevated atmospheric CO2 from 280 ppm pre-industrial levels to over 420 ppm today.
Primary Greenhouse Gases:
1. Carbon Dioxide (CO2): Longest persistence in the atmosphere (hundreds of years).
2. Methane (CH4): 80x more warming power than CO2 over 20 years, emitted from livestock, paddy fields, and gas pipeline leaks.
3. Nitrous Oxide (N2O): Emitted from synthetic nitrogen fertilizers.

Carbon Footprint:
A personal carbon footprint tallies direct emissions (vehicle gasoline, natural gas stoves) and Scope 2/3 indirect emissions (grid electricity, dietary choices, airline travel). Transitioning to plant-rich meals and public transit cuts personal carbon output by over 2 metric tons annually.""",
        "ai_summary": "• Human fossil fuel combustion drove atmospheric CO2 past 420 ppm.\n• Key gases: CO2 (high atmospheric persistence), CH4 (intense short-term warming).\n• Carbon footprints measure combined direct and indirect emissions.\n• Dietary shifts and public transit provide immediate personal emission reductions."
    },
    {
        "topic": "Climate Change",
        "title": "Ocean Acidification & Planetary Tipping Points",
        "difficulty": "advanced",
        "content_text": """The world's oceans absorb approximately 30% of anthropogenic CO2. When dissolved in seawater, CO2 forms carbonic acid (H2CO3), releasing hydrogen ions that react with carbonate ions.
This drop in pH makes it difficult for calcifying marine organisms (coral reefs, pteropods, mollusks) to synthesize calcium carbonate shells.

Planetary Tipping Points:
Beyond 1.5°C of warming, feedback loops threaten irreversible shifts:
• Permafrost Thaw: Trapped arctic methane release accelerating warming exponentially.
• Dieback of the Amazon Rainforest: Transition from a net carbon sink to an arid savannah.
• Greenland and Antarctic Ice Sheet collapse causing meters of sea-level rise.""",
        "ai_summary": "• Oceans absorb 30% of global CO2, lowering pH and driving acidification.\n• Depleted carbonate ions impede shell and reef growth.\n• Ecological tipping points can trigger self-reinforcing warming cycles.\n• Protecting natural biomes is critical to preserving global climate stability."
    },

    # Biodiversity
    {
        "topic": "Biodiversity",
        "title": "Ecosystem Services & Native Pollinators",
        "difficulty": "beginner",
        "content_text": """Biodiversity encompasses genetic diversity, species diversity, and ecosystem diversity.
Healthy ecosystems provide four distinct categories of services to human civilization:
1. Provisioning: Food, timber, medicinal plants, and clean freshwater.
2. Regulating: Climate modulation, flood buffering by wetlands, and pest control.
3. Supporting: Nutrient cycling, soil formation, and photosynthesis.
4. Cultural: Recreational, spiritual, and psychological well-being.

The Role of Pollinators:
One out of every three bites of food we consume depends directly on wild and domestic pollinators—bees, butterflies, moths, bats, and hoverflies. Planting indigenous flowering flora in urban gardens provides pesticide-free nectar and critical nesting habitats.""",
        "ai_summary": "• Biodiversity supports provisioning, regulating, supporting, and cultural services.\n• 1 in 3 food bites depends directly on pollinator species.\n• Urban development fragments native foraging corridors.\n• Native wildflower planting revitalizes urban pollinator populations."
    },
    {
        "topic": "Biodiversity",
        "title": "Wildlife Corridors & Rewilding Strategies",
        "difficulty": "intermediate",
        "content_text": """Habitat fragmentation caused by highways, urban sprawl, and monoculture agriculture divides wildlife into vulnerable, inbred genetic islands.
Wildlife Corridors:
Vegetated overpasses, green riparian buffers along rivers, and canopy rope bridges reconnect fragmented reserves. They allow large mammals and migratory species to move, mate, and forage safely without vehicle collisions.

Rewilding:
Rewilding involves reintroducing keystone species (such as apex predators or wetland-engineering beavers) and stepping back to let natural ecological succession repair self-sustaining wilderness landscapes.""",
        "ai_summary": "• Habitat fragmentation isolates animal populations into genetic bottlenecks.\n• Wildlife overpasses and riparian greenways restore safe migration corridors.\n• Keystone species reintroduction restores trophic cascade balances.\n• Rewilding enables ecosystems to achieve self-regulating resilience."
    }
]

BADGES_DATA = [
    {
        "name": "Waste Warrior",
        "description": "Demonstrated mastery across Waste Management lessons, scenario decisions, and quizzes.",
        "icon_url": "recycle",
        "rule_key": "waste_warrior"
    },
    {
        "name": "Water Guardian",
        "description": "Mastered freshwater conservation techniques and domestic audits.",
        "icon_url": "droplet",
        "rule_key": "water_guardian"
    },
    {
        "name": "Energy Saver",
        "description": "Learned to eliminate phantom loads and champion energy efficiency.",
        "icon_url": "zap",
        "rule_key": "energy_saver"
    },
    {
        "name": "Climate Pioneer",
        "description": "Understands planetary greenhouse dynamics and carbon reduction strategies.",
        "icon_url": "globe",
        "rule_key": "climate_pioneer"
    },
    {
        "name": "Biodiversity Champion",
        "description": "Dedicated to protecting native ecosystems and wildlife pollinators.",
        "icon_url": "leaf",
        "rule_key": "biodiversity_champion"
    },
    {
        "name": "Quiz Master",
        "description": "Achieved a score of 90% or higher on at least 3 distinct quizzes.",
        "icon_url": "award",
        "rule_key": "quiz_master"
    },
    {
        "name": "Eco Activist",
        "description": "Completed and had approved 5 verified real-world sustainability activities.",
        "icon_url": "shield-check",
        "rule_key": "eco_activist"
    },
    {
        "name": "5-Day Streak",
        "description": "Maintained high consistency and engagement across 5 consecutive active sessions.",
        "icon_url": "flame",
        "rule_key": "streak_5"
    }
]

CHALLENGES_DATA = [
    {
        "title": "Campus Single-Use Plastic Audit",
        "description": "Conduct a 24-hour tally of all single-use plastic cups, straws, and cutlery you encounter or prevent on your campus or home.",
        "frequency": "daily",
        "points_reward": 25,
        "topic": "Waste Management"
    },
    {
        "title": "Household Faucet Aerator Check",
        "description": "Inspect all water taps in your residence for dripping washers or install an inexpensive flow-reducing aerator mesh.",
        "frequency": "weekly",
        "points_reward": 30,
        "topic": "Water Conservation"
    },
    {
        "title": "Phantom Load Hunt",
        "description": "Identify and unplug at least 3 household or lab appliances currently sitting on continuous standby power.",
        "frequency": "daily",
        "points_reward": 20,
        "topic": "Energy Conservation"
    },
    {
        "title": "Meatless Monday Carbon Saver",
        "description": "Choose entirely plant-based meals for an entire day to prevent approximately 4 kg of greenhouse gas emissions.",
        "frequency": "weekly",
        "points_reward": 35,
        "topic": "Climate Change"
    },
    {
        "title": "Native Micro-Habitat Planting",
        "description": "Plant or care for a pot of native flowering flora or herbs on your balcony or windowsill for local pollinators.",
        "frequency": "weekly",
        "points_reward": 40,
        "topic": "Biodiversity"
    }
]

def run_seed():
    db = SessionLocal()
    try:
        print("[Seeder] Starting database seeding...")
        
        # 1. Seed Topics
        topic_objs = {}
        for t_name in TOPICS_DATA:
            t = db.query(Topic).filter(Topic.name == t_name).first()
            if not t:
                t = Topic(name=t_name)
                db.add(t)
                db.commit()
                db.refresh(t)
                print(f"[Seeder] Added topic: {t_name}")
            topic_objs[t_name] = t
            
        # 2. Seed Modules
        for m_data in MODULES_DATA:
            t = topic_objs.get(m_data["topic"])
            if not t:
                continue
            existing_m = db.query(Module).filter(
                Module.topic_id == t.id,
                Module.title == m_data["title"]
            ).first()
            if not existing_m:
                m = Module(
                    topic_id=t.id,
                    title=m_data["title"],
                    content_text=m_data["content_text"].strip(),
                    ai_summary=m_data["ai_summary"].strip(),
                    difficulty=m_data["difficulty"],
                    created_at=datetime.utcnow()
                )
                db.add(m)
                db.commit()
                print(f"[Seeder] Added module: {m_data['title']}")

        # 3. Seed Badges
        for b_data in BADGES_DATA:
            existing_b = db.query(Badge).filter(Badge.rule_key == b_data["rule_key"]).first()
            if not existing_b:
                b = Badge(
                    name=b_data["name"],
                    description=b_data["description"],
                    icon_url=b_data["icon_url"],
                    rule_key=b_data["rule_key"]
                )
                db.add(b)
                db.commit()
                print(f"[Seeder] Added badge: {b_data['name']}")

        # 4. Seed Challenges
        for c_data in CHALLENGES_DATA:
            existing_c = db.query(Challenge).filter(Challenge.title == c_data["title"]).first()
            if not existing_c:
                t = topic_objs.get(c_data.get("topic"))
                c = Challenge(
                    title=c_data["title"],
                    description=c_data["description"],
                    topic_id=t.id if t else None,
                    frequency=c_data["frequency"],
                    points_reward=c_data["points_reward"],
                    active_from=date.today(),
                    active_to=date.today() + timedelta(days=90)
                )
                db.add(c)
                db.commit()
                print(f"[Seeder] Added challenge: {c_data['title']}")

        # Clean up any legacy tester or unwanted domain accounts
        from app.models.activities import RealActivity
        legacy_users = db.query(User).filter(
            (User.email.like("%@jspmuni.edu.in")) | 
            (User.email.like("new_tester_%")) |
            (User.email == "teacher@ecotwin.ai") |
            (User.email == "student@ecotwin.ai")
        ).all()
        for lu in legacy_users:
            # Delete associated records
            db.query(DigitalTwin).filter(DigitalTwin.student_id == lu.id).delete(synchronize_session=False)
            db.query(RealActivity).filter((RealActivity.student_id == lu.id) | (RealActivity.teacher_id == lu.id)).delete(synchronize_session=False)
            db.delete(lu)
        db.commit()

        # 5. Seed Official Faculty / Teacher
        teacher_email = "faculty@1gmail.com"
        teacher = db.query(User).filter(User.email == teacher_email).first()
        if not teacher:
            teacher = User(
                name="Prof. Elena Vance (Lead Sustainability Mentor)",
                email=teacher_email,
                password_hash=get_password_hash("faculty1234"),
                role="teacher",
                is_approved=True,
                created_at=datetime.utcnow()
            )
            db.add(teacher)
            db.commit()
            print(f"[Seeder] Created demo teacher: {teacher_email} (password: faculty1234)")
        else:
            teacher.password_hash = get_password_hash("faculty1234")
            teacher.is_approved = True
            db.commit()

        # 6. Seed Official Student (Aria Sharma)
        student_email = "student@1gmail.com"
        student = db.query(User).filter(User.email == student_email).first()
        if not student:
            student = User(
                name="Aria Sharma",
                email=student_email,
                password_hash=get_password_hash("12345678"),
                role="student",
                is_approved=True,
                created_at=datetime.utcnow()
            )
            db.add(student)
            db.commit()
            db.refresh(student)

            twin = DigitalTwin(
                student_id=student.id,
                interests=["Waste Management", "Biodiversity"],
                knowledge_json={
                    "Waste Management": 65.0,
                    "Water Conservation": 70.0,
                    "Energy Conservation": 55.0,
                    "Climate Change": 50.0,
                    "Biodiversity": 75.0
                },
                engagement_score=65.0,
                consistency_score=80.0,
                eco_impact_score=64.5,
                weak_topics=["Climate Change", "Energy Conservation"],
                strong_topics=["Biodiversity", "Water Conservation"],
                points=250,
                level=2,
                last_active_at=datetime.utcnow()
            )
            db.add(twin)
            db.commit()
            print(f"[Seeder] Created demo student: {student_email} (password: 12345678)")
        else:
            student.password_hash = get_password_hash("12345678")
            student.is_approved = True
            db.commit()

        # 7. Seed Pending Students for Teacher Approval Testing
        pending_students_data = [
            {"name": "Rohit Sharma", "email": "rohit.sharma@1gmail.com", "interests": ["Water Conservation"]},
            {"name": "Ananya Verma", "email": "ananya.verma@1gmail.com", "interests": ["Energy Conservation", "Climate Change"]}
        ]
        for p_data in pending_students_data:
            p_user = db.query(User).filter(User.email == p_data["email"]).first()
            if not p_user:
                p_user = User(
                    name=p_data["name"],
                    email=p_data["email"],
                    password_hash=get_password_hash("12345678"),
                    role="student",
                    is_approved=False,
                    created_at=datetime.utcnow()
                )
                db.add(p_user)
                db.commit()
                db.refresh(p_user)

                p_twin = DigitalTwin(
                    student_id=p_user.id,
                    interests=p_data["interests"],
                    knowledge_json={t: 40.0 for t in TOPICS_DATA},
                    engagement_score=20.0,
                    consistency_score=50.0,
                    eco_impact_score=35.0,
                    weak_topics=TOPICS_DATA,
                    strong_topics=[],
                    points=0,
                    level=1,
                    last_active_at=datetime.utcnow()
                )
                db.add(p_twin)
                db.commit()
                print(f"[Seeder] Created pending student: {p_data['email']}")

        # 8. Seed Real-World Activities for Teacher Verification Queue
        topic_waste = db.query(Topic).filter(Topic.name == "Waste Management").first()
        topic_energy = db.query(Topic).filter(Topic.name == "Energy Conservation").first()
        
        if student and topic_waste:
            existing_acts = db.query(RealActivity).filter(RealActivity.student_id == student.id).all()
            if not existing_acts:
                act1 = RealActivity(
                    student_id=student.id,
                    topic_id=topic_waste.id,
                    title="Campus Compost Bin Setup",
                    description="Installed three aerated compost bins in the campus garden to process organic waste from the cafeteria.",
                    proof_url="/uploads/00a970fa-3ff9-4581-be77-6019a6c91ae4.jpg",
                    status="pending",
                    submitted_at=datetime.utcnow()
                )
                act2 = RealActivity(
                    student_id=student.id,
                    topic_id=topic_waste.id,
                    title="Dry Waste Segregation Drive",
                    description="Collected and separated 12kg of clean plastics, cardboard, and aluminum cans for recycling center pickup.",
                    proof_url="/uploads/00a970fa-3ff9-4581-be77-6019a6c91ae4.jpg",
                    status="approved",
                    teacher_id=teacher.id if teacher else None,
                    feedback="Superb initiative! Clear separation demonstrated.",
                    submitted_at=datetime.utcnow() - timedelta(days=2),
                    reviewed_at=datetime.utcnow() - timedelta(days=1)
                )
                db.add_all([act1, act2])
                db.commit()
                print("[Seeder] Created demo real-world activity submissions.")

        # 9. Seed Scenario Games from SCENARIO_BANK (150 Scenarios: 5 topics x 3 difficulties x 10 questions)
        from app.services.scenario_bank import SCENARIO_BANK
        from app.models.games import Game
        
        # Clean up any legacy placeholder games without 4-option structure
        from app.models.games import GameAttempt
        old_games = db.query(Game).all()
        for g in old_games:
            if not g.choices_json or (isinstance(g.choices_json, dict) and "options" not in g.choices_json) or (isinstance(g.choices_json, list) and len(g.choices_json) < 4):
                db.query(GameAttempt).filter(GameAttempt.game_id == g.id).delete()
                db.delete(g)
        db.commit()

        for topic_name, diff_dict in SCENARIO_BANK.items():
            topic = db.query(Topic).filter(Topic.name == topic_name).first()
            if not topic:
                continue
            for diff, scenarios in diff_dict.items():
                for s in scenarios:
                    existing = db.query(Game).filter(
                        Game.topic_id == topic.id,
                        Game.difficulty == diff,
                        Game.scenario_text == s["scenario"]
                    ).first()
                    if not existing:
                        choices = [
                            {
                                "text": opt,
                                "is_correct": opt.strip().startswith(s["correct_option"]),
                                "consequence": s["explanation"] if opt.strip().startswith(s["correct_option"]) else f"Suboptimal action. {s['explanation']}",
                                "score": 10.0 if opt.strip().startswith(s["correct_option"]) else 2.0
                            }
                            for opt in s["options"]
                        ]
                        choices_payload = {
                            "options": s["options"],
                            "correct_option": s["correct_option"],
                            "explanation": s["explanation"],
                            "choices": choices
                        }
                        new_g = Game(
                            topic_id=topic.id,
                            scenario_text=s["scenario"],
                            difficulty=diff,
                            choices_json=choices_payload,
                            generated_at=datetime.utcnow()
                        )
                        db.add(new_g)
        db.commit()
        print(f"[Seeder] Successfully verified {db.query(Game).count()} 4-choice scenario games in database!")

        print("[Seeder] Seeding finished successfully!")
    finally:
        db.close()

if __name__ == "__main__":
    run_seed()

