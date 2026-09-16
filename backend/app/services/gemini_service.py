import os
import json
import random
from typing import Dict, Any, List, Optional
from app.config import settings

# Track API calls made today
API_USAGE_COUNTER = {"calls_today": 0, "last_reset_date": None}

class GeminiService:
    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY
        self.client = None
        if self.api_key:
            try:
                import google.generativeai as genai
                genai.configure(api_key=self.api_key)
                try:
                    self.model = genai.GenerativeModel("gemini-3.6-flash")
                    self.client = True
                    print("Gemini 3.6 Flash initialized successfully.")
                except Exception:
                    self.model = genai.GenerativeModel("gemini-flash-latest")
                    self.client = True
                    print("Gemini Flash Latest initialized successfully.")
            except Exception as e:
                print(f"Notice: Could not initialize Gemini SDK ({e}). Fallback bank will be active.")

    def _increment_usage(self):
        global API_USAGE_COUNTER
        API_USAGE_COUNTER["calls_today"] += 1

    # ==========================================
    # 1. AI Quiz Generation
    # ==========================================
    def generate_quiz(
        self,
        topic_name: str,
        difficulty: str = "beginner",
        past_questions: Optional[List[str]] = None,
        weak_subtopics: Optional[List[str]] = None
    ) -> List[Dict[str, Any]]:
        """
        Generates 5 multiple choice questions.
        Returns strict list of dicts:
        [{question, options: [4], correct_option: 'A'|'B'|'C'|'D', explanation}]
        """
        if self.client:
            prompt = f"""You are an environmental science educator.
Generate 5 multiple-choice questions on '{topic_name}' at '{difficulty}' level for a student.
Avoid repeating these previously asked questions: {past_questions or []}.
Focus on these student weak subtopics if provided: {weak_subtopics or []}.

Return strictly valid JSON only (no markdown code fences, no extra text):
[
  {{
    "question": "Clear question text",
    "options": ["A. Option 1", "B. Option 2", "C. Option 3", "D. Option 4"],
    "correct_option": "A",
    "explanation": "Why this is correct"
  }}
]"""
            try:
                self._increment_usage()
                response = self.model.generate_content(prompt, generation_config={"temperature": 0.3})
                raw_text = response.text.strip()
                # Clean possible markdown block
                if raw_text.startswith("```json"):
                    raw_text = raw_text[7:]
                if raw_text.startswith("```"):
                    raw_text = raw_text[3:]
                if raw_text.endswith("```"):
                    raw_text = raw_text[:-3]
                data = json.loads(raw_text.strip())
                if isinstance(data, list) and len(data) >= 3:
                    return data[:5]
            except Exception as e:
                print(f"Gemini quiz generation fallback triggered: {e}")

        # Fallback question bank
        return self._get_fallback_quiz(topic_name, difficulty, past_questions)

    # ==========================================
    # 2. Scenario Game Generation
    # ==========================================
    # 2. AI Scenario Decision Engine (10-Question Rounds & Single Games)
    # ==========================================
    def generate_scenario_questions(
        self,
        topic_name: str,
        difficulty: str = "intermediate",
        count: int = 10,
        past_scenarios: Optional[List[str]] = None
    ) -> List[Dict[str, Any]]:
        """
        Generates `count` realistic decision dilemma scenarios for `topic_name` at `difficulty` level.
        Each scenario has exactly 4 choices (A, B, C, D) where ONLY ONE is correct and 3 are wrong,
        accompanied by the correct option and detailed mistake explanation for precision study.
        """
        from app.services.scenario_bank import SCENARIO_BANK

        if self.client:
            prompt = f"""You are an environmental science educator and gamification designer.
Generate {count} realistic, engaging environmental decision dilemma questions on '{topic_name}' at '{difficulty}' level (e.g., campus, hostel, home, urban community, or local ecosystem).
Strictly avoid repeating any of these previous scenarios: {past_scenarios or []}.

Strict Rules for EACH scenario:
1. "scenario": A realistic dilemma where a student or team faces an environmental challenge and must choose a response.
2. "options": A list of exactly 4 choices labeled "A. ...", "B. ...", "C. ...", "D. ...".
3. Exactly ONE choice must be the scientifically verified, most sustainable and impactful solution.
4. The remaining THREE choices must be wrong or harmful actions (e.g. greenwashing, shifting the burden, ineffective half-measures, or toxic dumping).
5. "correct_option": The letter of the only correct choice ('A', 'B', 'C', or 'D').
6. "explanation": A detailed, educational analysis explaining why the correct choice is optimal and why the other three choices cause ecological degradation or fail, so students can study their mistakes precisely.

Return strictly valid JSON only as an array of {count} objects (no markdown fences, no extra preamble):
[
  {{
    "scenario": "...",
    "options": [
      "A. ...",
      "B. ...",
      "C. ...",
      "D. ..."
    ],
    "correct_option": "A",
    "explanation": "..."
  }}
]"""
            try:
                self._increment_usage()
                response = self.model.generate_content(prompt, generation_config={"temperature": 0.4})
                raw_text = response.text.strip()
                if raw_text.startswith("```json"):
                    raw_text = raw_text[7:]
                if raw_text.startswith("```"):
                    raw_text = raw_text[3:]
                if raw_text.endswith("```"):
                    raw_text = raw_text[:-3]
                data = json.loads(raw_text.strip())
                if isinstance(data, list) and len(data) > 0:
                    valid_items = []
                    for item in data:
                        if (
                            "scenario" in item
                            and "options" in item
                            and len(item["options"]) == 4
                            and "correct_option" in item
                            and "explanation" in item
                        ):
                            valid_items.append(item)
                    if len(valid_items) >= count:
                        return valid_items[:count]
            except Exception as e:
                print(f"Gemini scenario batch generation fallback: {e}")

        # Fallback to SCENARIO_BANK
        topic_scenarios = SCENARIO_BANK.get(topic_name, SCENARIO_BANK["Waste Management"]).get(
            difficulty.lower(),
            SCENARIO_BANK.get(topic_name, SCENARIO_BANK["Waste Management"]).get("intermediate", [])
        )
        
        # Exclude past scenarios to guarantee non-repeating questions
        if past_scenarios:
            unseen = [s for s in topic_scenarios if s["scenario"] not in past_scenarios]
            if len(unseen) >= count:
                return unseen[:count]
            elif unseen:
                # Return unseen plus seen to satisfy count
                seen = [s for s in topic_scenarios if s["scenario"] in past_scenarios]
                return (unseen + seen)[:count]

        return topic_scenarios[:count]

    def generate_scenario_game(self, topic_name: str, difficulty: str = "intermediate") -> Dict[str, Any]:
        """
        Generates one real-world decision scenario with 4 choices (1 correct, 3 wrong).
        """
        scenarios = self.generate_scenario_questions(topic_name, difficulty, count=1)
        if scenarios:
            s = scenarios[0]
            choices = [
                {
                    "text": opt,
                    "consequence": s["explanation"] if opt.strip().startswith(s["correct_option"]) else f"Suboptimal action. {s['explanation']}",
                    "score": 10.0 if opt.strip().startswith(s["correct_option"]) else 2.5
                }
                for opt in s["options"]
            ]
            return {
                "scenario": s["scenario"],
                "choices": choices,
                "options": s["options"],
                "correct_option": s["correct_option"],
                "explanation": s["explanation"]
            }
        return self._get_fallback_scenario(topic_name, difficulty)


    # ==========================================
    # 3. AI Eco Mentor (Conversational)
    # ==========================================
    def chat_mentor(
        self,
        student_message: str,
        weak_topics: List[str],
        recent_summary: str
    ) -> str:
        if self.client:
            prompt = f"""You are EcoTwin AI's mentor, an encouraging, knowledgeable environmental guide for students.
Student's current weak topics: {weak_topics}.
Student's recent activity: {recent_summary}.

Student's message: "{student_message}"

Answer the student conversationally in 2-3 paragraphs. Encourage their curiosity, explain concepts clearly, and suggest one actionable next step (e.g. a specific practice scenario, quiz, or real-world challenge on the platform)."""
            try:
                self._increment_usage()
                response = self.model.generate_content(prompt, generation_config={"temperature": 0.7})
                return response.text.strip()
            except Exception as e:
                print(f"Gemini mentor chat fallback triggered: {e}")

        # Fallback mentor response
        focus = weak_topics[0] if weak_topics else "sustainability practices"
        return (
            f"Hello! I'm your EcoTwin AI Mentor. That's a great question regarding environmental action. "
            f"Looking at your learning twin, focusing on {focus} would be a fantastic next step today! "
            f"Remember, small individual habits—such as reducing single-use plastics and monitoring daily power usage—aggregate into immense ecological impacts. "
            f"Why not test your skills with a quick scenario game or review the latest module?"
        )

    # ==========================================
    # 4. Lesson Summary Generator
    # ==========================================
    def summarize_lesson(self, content_text: str) -> str:
        if self.client:
            prompt = f"Summarize this lesson content into 4-6 concise bullet points suitable for quick student review:\n\n{content_text}"
            try:
                self._increment_usage()
                response = self.model.generate_content(prompt)
                return response.text.strip()
            except Exception as e:
                print(f"Gemini summarizer fallback triggered: {e}")

        # Simple extractive fallback
        lines = [line.strip() for line in content_text.split("\n") if line.strip() and len(line) > 20]
        bullets = [f"• {line[:120]}..." if len(line) > 120 else f"• {line}" for line in lines[:4]]
        return "\n".join(bullets) if bullets else "• Key environmental principles and practical conservation steps."

    # ==========================================
    # Fallback Banks
    # ==========================================
    def _get_fallback_quiz(self, topic: str, difficulty: str, past_questions: Optional[List[str]] = None) -> List[Dict[str, Any]]:
        bank = {
            "Waste Management": [
                {
                    "question": "Which of the following is considered biodegradable waste?",
                    "options": ["A. Plastic packaging", "B. Vegetable peels", "C. Glass bottles", "D. Aluminium foil"],
                    "correct_option": "B",
                    "explanation": "Vegetable peels decompose naturally through microorganisms, returning organic nutrients to the soil."
                },
                {
                    "question": "What does the concept of 'Circular Economy' primarily advocate?",
                    "options": ["A. Burning waste to create ash", "B. Designing out waste and keeping materials in use", "C. Shipping waste overseas", "D. Increasing landfill depths"],
                    "correct_option": "B",
                    "explanation": "A circular economy aims to eliminate waste by continually keeping materials in productive use."
                },
                {
                    "question": "What is the primary danger of leachate from municipal landfills?",
                    "options": ["A. Soil and groundwater contamination", "B. Ozone depletion", "C. Solar flare amplification", "D. Cloud formation"],
                    "correct_option": "A",
                    "explanation": "Leachate is toxic liquid formed when rain percolates through waste, risking serious groundwater pollution."
                },
                {
                    "question": "Which plastic resin identification code (RIC) is most commonly recycled into textiles and fleece?",
                    "options": ["A. #1 PET (Polyethylene Terephthalate)", "B. #3 PVC", "C. #6 PS", "D. #7 Other"],
                    "correct_option": "A",
                    "explanation": "PET (#1), commonly used in water bottles, is readily recycled into polyester fibers and fabrics."
                },
                {
                    "question": "In the waste hierarchy, which tier is the most environmentally preferable?",
                    "options": ["A. Energy recovery", "B. Composting", "C. Source reduction / Prevention", "D. Controlled landfilling"],
                    "correct_option": "C",
                    "explanation": "Preventing waste at the source reduces the need for extraction, processing, and disposal entirely."
                },
                {
                    "question": "How long does a standard plastic bottle take to decompose in the environment?",
                    "options": ["A. 10 years", "B. 50 years", "C. Up to 450 years", "D. 2 weeks"],
                    "correct_option": "C",
                    "explanation": "PET plastic breaks down through photodegradation into microplastics, taking up to 450 years or longer."
                }
            ],
            "Water Conservation": [
                {
                    "question": "What percentage of the Earth's total water is readily accessible freshwater?",
                    "options": ["A. About 25%", "B. Less than 1%", "C. Exactly 10%", "D. Nearly 50%"],
                    "correct_option": "B",
                    "explanation": "Over 97% of Earth's water is saline, and of the remaining freshwater, most is locked in ice caps."
                },
                {
                    "question": "Which irrigation technique offers the highest water-use efficiency for agriculture?",
                    "options": ["A. Flood irrigation", "B. Overhead sprinkler", "C. Drip irrigation", "D. Furrow flooding"],
                    "correct_option": "C",
                    "explanation": "Drip irrigation delivers water directly to plant root zones, minimizing evaporation and runoff losses."
                },
                {
                    "question": "What is greywater?",
                    "options": ["A. Untreated sewage water", "B. Wastewater from sinks, showers, and laundry", "C. Industrial toxic sludge", "D. Rainwater collected directly from clouds"],
                    "correct_option": "B",
                    "explanation": "Greywater is domestic wastewater without fecal contamination, suitable for reuse in irrigation and toilets."
                },
                {
                    "question": "What is the primary objective of a rainwater harvesting system?",
                    "options": ["A. To purify seawater", "B. To capture and store stormwater runoff for local use and aquifer recharge", "C. To stop rainstorms", "D. To cool down rooftops"],
                    "correct_option": "B",
                    "explanation": "Rainwater harvesting collects precipitation from catchments, reducing mains demand and recharging local groundwater."
                },
                {
                    "question": "A typical running tap wastes approximately how much water per minute?",
                    "options": ["A. 0.5 liters", "B. 6 to 12 liters", "C. 50 liters", "D. 100 milliliters"],
                    "correct_option": "B",
                    "explanation": "An open household faucet discharges around 6 to 12 liters per minute, making faucet aerators highly effective."
                }
            ],
            "Energy Conservation": [
                {
                    "question": "What is 'phantom load' (vampire power) in household electricity?",
                    "options": ["A. Electricity stolen by neighbors", "B. Power consumed by appliances on standby mode", "C. Power loss through lightning strikes", "D. Solar inverter overheating"],
                    "correct_option": "B",
                    "explanation": "Many modern appliances draw power continuously while switched off or left in standby mode."
                },
                {
                    "question": "Which lighting technology is the most energy-efficient for indoor use?",
                    "options": ["A. Incandescent bulb", "B. Halogen lamp", "C. Compact Fluorescent (CFL)", "D. Light Emitting Diode (LED)"],
                    "correct_option": "D",
                    "explanation": "LEDs convert up to 90% of electricity directly into light, using 75% less energy than incandescents."
                },
                {
                    "question": "What does a Building Energy Efficiency Rating (e.g. LEED or BEE Stars) signify?",
                    "options": ["A. The building's architectural style", "B. How sustainably and efficiently the building utilizes energy and resources", "C. The height of the skyscraper", "D. The market resale value of the property"],
                    "correct_option": "B",
                    "explanation": "Energy ratings benchmark heating, cooling, lighting, and envelope performance against standard baselines."
                },
                {
                    "question": "Which renewable energy source has the lowest lifecycle greenhouse gas emissions?",
                    "options": ["A. Coal with carbon capture", "B. Nuclear, Wind, and Solar photovoltaic", "C. Natural gas peaking plant", "D. Diesel generators"],
                    "correct_option": "B",
                    "explanation": "Wind, solar, and nuclear have lifecycle emissions orders of magnitude lower than fossil thermal generation."
                },
                {
                    "question": "How does setting an air conditioner thermostat from 18°C to 24°C impact energy consumption?",
                    "options": ["A. Increases energy by 30%", "B. Reduces energy usage by 18-25%", "C. Has zero effect on power", "D. Damages the compressor"],
                    "correct_option": "B",
                    "explanation": "Each 1°C increase in AC setpoint saves approximately 3-6% of electricity consumption."
                }
            ],
            "Climate Change": [
                {
                    "question": "Which greenhouse gas has the highest Global Warming Potential (GWP) over a 20-year horizon?",
                    "options": ["A. Carbon Dioxide (CO2)", "B. Methane (CH4)", "C. Water vapor", "D. Oxygen"],
                    "correct_option": "B",
                    "explanation": "Methane is roughly 84 times more potent than CO2 in trapping heat over a 20-year timeline."
                },
                {
                    "question": "What is ocean acidification primarily caused by?",
                    "options": ["A. Oil spills", "B. Absorption of atmospheric carbon dioxide by ocean waters", "C. Acid rain from sulfur factories", "D. Plastic debris fragmentation"],
                    "correct_option": "B",
                    "explanation": "Oceans absorb ~30% of anthropogenic CO2, reacting with seawater to produce carbonic acid and lowering pH."
                },
                {
                    "question": "What is the global warming limit target established by the Paris Agreement?",
                    "options": ["A. 5.0°C", "B. Well below 2.0°C, aiming for 1.5°C above pre-industrial levels", "C. 0.0°C", "D. 3.5°C"],
                    "correct_option": "B",
                    "explanation": "The Paris Agreement aims to limit temperature rise to 1.5°C to avoid irreversible ecological tipping points."
                },
                {
                    "question": "What is the Albedo effect?",
                    "options": ["A. The measure of how much solar radiation a surface reflects back to space", "B. The rate of coral reef bleaching", "C. The speed of desertification", "D. The thickness of permafrost"],
                    "correct_option": "A",
                    "explanation": "Ice and snow have high albedo (reflecting heat); when they melt, darker oceans absorb more solar heat, accelerating warming."
                },
                {
                    "question": "Which sector currently accounts for the largest share of global greenhouse gas emissions?",
                    "options": ["A. Aviation alone", "B. Energy supply and electricity generation", "C. Domestic heating", "D. Space exploration"],
                    "correct_option": "B",
                    "explanation": "Burning coal, gas, and oil for electricity and industrial heat represents the largest single emissions source globally."
                }
            ],
            "Biodiversity": [
                {
                    "question": "What is an indicator species in an ecosystem?",
                    "options": ["A. An animal that changes color every season", "B. An organism whose health reflects the overall environmental condition of the ecosystem", "C. The fastest predator in the forest", "D. An invasive plant species"],
                    "correct_option": "B",
                    "explanation": "Frogs and lichens are classic indicator species; their sensitivity warns scientists of pollution and ecological shifts."
                },
                {
                    "question": "What is the single greatest direct driver of terrestrial biodiversity loss today?",
                    "options": ["A. Habitat destruction and land-use change", "B. Asteroid impacts", "C. Volcanic eruptions", "D. Wind turbines"],
                    "correct_option": "A",
                    "explanation": "Deforestation for agriculture and urbanization causes the vast majority of terrestrial species decline."
                },
                {
                    "question": "What vital ecosystem service do pollinators like bees, bats, and butterflies provide?",
                    "options": ["A. Filtering atmospheric nitrogen", "B. Enabling reproduction in 75% of leading food crops and wild plants", "C. Purifying groundwater aquifers", "D. Generating soil minerals"],
                    "correct_option": "B",
                    "explanation": "Over 75% of global food crops rely partially or entirely on animal pollination for yield and seed setting."
                },
                {
                    "question": "What is an ecological corridor?",
                    "options": ["A. An underground subway for cargo", "B. A connected strip of natural habitat linking isolated wildlife populations", "C. A glass greenhouse in a zoo", "D. A logging road through a reserve"],
                    "correct_option": "B",
                    "explanation": "Corridors allow gene flow, animal migration, and climate adaptation between fragmented protected areas."
                },
                {
                    "question": "Why are mangrove forests classified as critical biodiversity hotspots?",
                    "options": ["A. They produce commercial lumber quickly", "B. They serve as marine fish nurseries, sequester blue carbon, and buffer coastal surges", "C. They prevent high ocean tides", "D. They warm up coastal currents"],
                    "correct_option": "B",
                    "explanation": "Mangrove roots provide sheltered breeding grounds for coastal fauna while trapping huge amounts of organic carbon."
                }
            ]
        }
        
        # Pick topic bank, or fallback to Waste Management
        topic_questions = bank.get(topic, bank["Waste Management"])
        # Ensure we don't repeat recent past questions
        filtered = [q for q in topic_questions if not (past_questions and q["question"] in past_questions)]
        if len(filtered) < 5:
            filtered = topic_questions
        random.shuffle(filtered)
        return filtered[:5]

    def _get_fallback_scenario(self, topic: str, difficulty: str) -> Dict[str, Any]:
        from app.services.scenario_bank import SCENARIO_BANK
        topic_dict = SCENARIO_BANK.get(topic, SCENARIO_BANK["Waste Management"])
        diff_scenarios = topic_dict.get(difficulty.lower(), topic_dict.get("intermediate", []))
        s = diff_scenarios[0] if diff_scenarios else {
            "scenario": "You notice your college hostel or neighborhood generates 200 kg of mixed unsegregated waste daily.",
            "options": [
                "A. Organize a three-bin segregation system and partner with a local composting unit.",
                "B. Hire a private hauler to dump it in an unauthorized yard.",
                "C. Post informational awareness posters on the wall without providing separate bins.",
                "D. Burn the waste in open pits during the night."
            ],
            "correct_option": "A",
            "explanation": "Three-bin source segregation and community composting diverts 60%+ waste from landfills."
        }
        choices = [
            {
                "text": opt,
                "consequence": s["explanation"] if opt.strip().startswith(s["correct_option"]) else f"Suboptimal action. {s['explanation']}",
                "score": 10.0 if opt.strip().startswith(s["correct_option"]) else 2.5
            }
            for opt in s["options"]
        ]
        return {
            "scenario": s["scenario"],
            "choices": choices,
            "options": s["options"],
            "correct_option": s["correct_option"],
            "explanation": s["explanation"]
        }

gemini_service = GeminiService()
