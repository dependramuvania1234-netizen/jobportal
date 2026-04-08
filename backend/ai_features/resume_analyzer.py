"""
Resume analyzer: extracts skills from uploaded PDF resumes.
Uses keyword matching against a common skills dictionary.
"""

COMMON_SKILLS = [
    # Programming Languages
    'python', 'javascript', 'typescript', 'java', 'c++', 'c#', 'ruby', 'go', 'rust',
    'php', 'swift', 'kotlin', 'scala', 'r', 'matlab', 'perl', 'bash', 'shell',
    # Frontend
    'react', 'vue', 'angular', 'svelte', 'html', 'css', 'sass', 'tailwind',
    'bootstrap', 'jquery', 'redux', 'next.js', 'nuxt', 'gatsby',
    # Backend
    'django', 'flask', 'fastapi', 'node.js', 'express', 'spring', 'rails',
    'laravel', 'asp.net', 'graphql', 'rest api', 'websocket',
    # Database
    'mysql', 'postgresql', 'mongodb', 'redis', 'sqlite', 'oracle', 'elasticsearch',
    'cassandra', 'dynamodb', 'firebase',
    # Cloud & DevOps
    'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'terraform', 'jenkins',
    'ci/cd', 'github actions', 'ansible', 'linux', 'nginx',
    # Data & AI
    'machine learning', 'deep learning', 'tensorflow', 'pytorch', 'scikit-learn',
    'pandas', 'numpy', 'data analysis', 'data science', 'nlp', 'computer vision',
    'sql', 'tableau', 'power bi', 'excel',
    # Other
    'git', 'agile', 'scrum', 'jira', 'figma', 'photoshop', 'project management',
    'communication', 'leadership', 'problem solving', 'teamwork',
]


def extract_text_from_pdf(file_path):
    """Extract text from PDF file."""
    text = ''
    try:
        import pdfplumber
        with pdfplumber.open(file_path) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + '\n'
    except ImportError:
        pass
    except Exception:
        pass
    return text


def extract_skills_from_resume(file_path):
    """Extract skills from a resume PDF."""
    text = extract_text_from_pdf(file_path)
    if not text:
        return []

    text_lower = text.lower()
    found_skills = []

    for skill in COMMON_SKILLS:
        if skill in text_lower:
            found_skills.append(skill)

    return list(set(found_skills))


def extract_skills_from_text(text):
    """Extract skills from raw text."""
    if not text:
        return []
    text_lower = text.lower()
    found_skills = []
    for skill in COMMON_SKILLS:
        if skill in text_lower:
            found_skills.append(skill)
    return list(set(found_skills))
