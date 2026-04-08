"""
Run this to seed demo data:
  python seed_data.py
"""
import os
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')

import django
django.setup()

from accounts.models import User
from jobs.models import Job, Skill

print("Creating demo users...")

# Admin
if not User.objects.filter(username='admin').exists():
    admin = User.objects.create_superuser('admin', 'admin@jobhub.com', 'admin123')
    admin.role = 'admin'
    admin.first_name = 'Admin'
    admin.last_name = 'User'
    admin.save()
    print("  ✓ Admin: admin / admin123")

# Recruiter
if not User.objects.filter(username='recruiter1').exists():
    r = User(username='recruiter1', email='recruiter@techcorp.com', role='recruiter',
             first_name='Sarah', last_name='Johnson', company_name='TechCorp Inc.')
    r.set_password('pass123')
    r.save()
    print("  ✓ Recruiter: recruiter1 / pass123")

# Job Seeker
if not User.objects.filter(username='seeker1').exists():
    js = User(username='seeker1', email='seeker@email.com', role='job_seeker',
              first_name='Alex', last_name='Smith')
    js.set_password('pass123')
    js.save()
    print("  ✓ Job Seeker: seeker1 / pass123")

print("\nCreating skills...")
skills_data = ['python', 'react', 'django', 'javascript', 'machine learning', 'sql', 'aws', 'docker']
skills = {}
for s in skills_data:
    skill, _ = Skill.objects.get_or_create(name=s)
    skills[s] = skill
print(f"  ✓ {len(skills)} skills created")

print("\nCreating sample jobs...")
recruiter = User.objects.get(username='recruiter1')

jobs_data = [
    {
        'title': 'Senior Python Developer',
        'description': 'We are looking for an experienced Python developer to join our backend team...',
        'company_name': 'TechCorp Inc.',
        'location': 'San Francisco, CA',
        'job_type': 'full_time',
        'salary_min': 120000,
        'salary_max': 160000,
        'experience_years': 4,
        'status': 'approved',
        'skill_names': ['python', 'django', 'sql', 'docker'],
    },
    {
        'title': 'React Frontend Engineer',
        'description': 'Join our frontend team to build amazing user interfaces...',
        'company_name': 'TechCorp Inc.',
        'location': 'Remote',
        'job_type': 'remote',
        'salary_min': 90000,
        'salary_max': 130000,
        'experience_years': 2,
        'status': 'approved',
        'skill_names': ['react', 'javascript'],
    },
    {
        'title': 'ML Engineer',
        'description': 'Work on cutting-edge machine learning models...',
        'company_name': 'TechCorp Inc.',
        'location': 'New York, NY',
        'job_type': 'full_time',
        'salary_min': 140000,
        'salary_max': 200000,
        'experience_years': 3,
        'status': 'pending',
        'skill_names': ['machine learning', 'python', 'sql'],
    },
]

for jd in jobs_data:
    if not Job.objects.filter(title=jd['title']).exists():
        skill_names = jd.pop('skill_names')
        job = Job.objects.create(recruiter=recruiter, **jd)
        for s in skill_names:
            if s in skills:
                job.skills.add(skills[s])
        print(f"  ✓ {job.title} ({job.status})")

print("\n🎉 Demo data seeded successfully!")
print("\nStart the backend:")
print("  python manage.py runserver")
print("\nStart the frontend (separate terminal):")
print("  cd ../frontend && npm run dev")
