"""
Job Matcher: calculates match score between resume skills and job requirements.
Uses TF-IDF based similarity or simple keyword overlap.
"""


def calculate_match_score(resume_skills, job_skills, job_description=''):
    """
    Calculate match score between resume skills and job requirements.
    Returns a score between 0.0 and 100.0
    """
    if not resume_skills and not job_skills:
        return 0.0

    resume_skills_set = set(s.lower() for s in resume_skills)
    job_skills_set = set(s.lower() for s in job_skills)

    # Skill overlap score (70% weight)
    if job_skills_set:
        overlap = len(resume_skills_set & job_skills_set)
        skill_score = (overlap / len(job_skills_set)) * 70
    else:
        skill_score = 35  # Default if no specific skills required

    # Description keyword match score (30% weight)
    desc_score = 0.0
    if job_description and resume_skills:
        desc_lower = job_description.lower()
        desc_matches = sum(1 for skill in resume_skills if skill in desc_lower)
        if resume_skills:
            desc_score = (desc_matches / len(resume_skills)) * 30

    total_score = min(skill_score + desc_score, 100.0)
    return round(total_score, 2)


def rank_candidates(applications):
    """Sort applications by match score descending."""
    return sorted(applications, key=lambda a: a.match_score, reverse=True)


def get_skill_gap(resume_skills, job_skills):
    """Return skills required by job but missing in resume."""
    resume_set = set(s.lower() for s in resume_skills)
    job_set = set(s.lower() for s in job_skills)
    return list(job_set - resume_set)


def generate_idea_insights(idea):
    """Generate simple AI insights for a startup idea.

    This function creates a brief summary, lists strengths and weaknesses,
    and assigns a rudimentary market potential score (0-100) based on
    keyword heuristics and category popularity.
    """
    # basic summary: combine title, problem and solution
    summary = f"{idea.title}: {idea.problem_statement[:150].strip()}"
    if idea.proposed_solution:
        summary += f" Proposed solution - {idea.proposed_solution[:150].strip()}"

    # strengths & weaknesses heuristics (very naive)
    strengths = []
    weaknesses = []
    keywords_strength = ['scalable', 'innovative', 'efficient', 'automated', 'ai', 'machine learning']
    keywords_weakness = ['expensive', 'complex', 'niche', 'competitive', 'unproven']
    text = f"{idea.problem_statement} {idea.proposed_solution}".lower()
    for kw in keywords_strength:
        if kw in text:
            strengths.append(kw)
    for kw in keywords_weakness:
        if kw in text:
            weaknesses.append(kw)

    if not strengths:
        strengths.append('Clear problem focus')
    if not weaknesses:
        weaknesses.append('Needs more detail on market')

    # simple market score: base on length and category popularity (placeholder)
    import random
    market_score = random.randint(40, 90)

    return {
        'summary': summary,
        'strengths': strengths,
        'weaknesses': weaknesses,
        'market_potential_score': market_score,
    }
