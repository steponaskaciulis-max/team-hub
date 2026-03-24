import { addDoc, doc, updateDoc, deleteDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase/config'
import { roadmapCol } from '../firebase/firestore'

export async function createMilestone(data) {
  return addDoc(roadmapCol, {
    ...data,
    steps: data.steps || [],
    progress: 0,
    status: data.status || 'planned',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  })
}

export async function updateMilestone(id, data) {
  await updateDoc(doc(db, 'roadmap', id), {
    ...data,
    updatedAt: serverTimestamp()
  })
}

export async function deleteMilestone(id) {
  await deleteDoc(doc(db, 'roadmap', id))
}

export async function toggleStep(id, steps, stepIndex) {
  const updated = steps.map((s, i) =>
    i === stepIndex ? { ...s, done: !s.done } : s
  )
  const progress = Math.round((updated.filter((s) => s.done).length / updated.length) * 100)
  await updateDoc(doc(db, 'roadmap', id), {
    steps: updated,
    progress,
    updatedAt: serverTimestamp()
  })
}

export async function seedRoadmap() {
  const milestones = [
    {
      order: 1,
      title: 'Transnationalise the Association',
      phase: 'Phase 1 — Foundation',
      color: '#6366f1',
      status: 'in_progress',
      progress: 0,
      goal: null,
      goalLabel: null,
      description: 'Restructure Association Trimegiste to operate internationally and qualify for grants from U.S.-based foundations and organisations.',
      startDate: new Date('2026-04-01'),
      endDate: new Date('2026-07-31'),
      steps: [
        { text: 'Research legal frameworks: 501(c)(3), fiscal sponsorship, or foreign-qualified entity', done: false },
        { text: 'Consult a US-based attorney specialising in international NGO law', done: false },
        { text: 'Draft bilingual bylaws (English/French) compliant with US and EU regulations', done: false },
        { text: 'Register the association in a US-friendly state (Delaware or New York)', done: false },
        { text: 'Obtain an Employer Identification Number (EIN) from the IRS', done: false },
        { text: 'Apply for 501(c)(3) tax-exempt status (Form 1023 or 1023-EZ)', done: false },
        { text: 'Open a US non-profit bank account (Mercury or Chase for Nonprofits)', done: false },
        { text: 'Register on Candid/GuideStar to become visible to US grant-makers', done: false },
        { text: 'Create a professional English-language website and impact report', done: false },
        { text: 'Identify 20+ US foundations aligned with Youth & Education', done: false },
        { text: 'Prepare grant application templates and compliance documentation', done: false },
        { text: 'Set up a US PayPal Giving Fund or Stripe account for US donations', done: false }
      ],
      assigneeIds: []
    },
    {
      order: 2,
      title: 'Corporate Outreach Campaign',
      phase: 'Phase 2 — Fundraising',
      color: '#10b981',
      status: 'planned',
      progress: 0,
      goal: 15000,
      goalLabel: '€15,000 Target',
      description: 'Contact a minimum of 100 companies across the US and France, secure corporate sponsorships and donations to raise at least €15,000.',
      startDate: new Date('2026-06-01'),
      endDate: new Date('2026-10-31'),
      steps: [
        { text: 'Build a CRM spreadsheet with 50 French + 50 US company targets', done: false },
        { text: 'Research CSR budgets and donation history of target companies', done: false },
        { text: 'Create a bilingual (EN/FR) professional sponsorship pitch deck', done: false },
        { text: 'Define 3 sponsorship tiers: Bronze €500 · Silver €1,500 · Gold €3,000+', done: false },
        { text: 'Write personalised outreach email templates per company type', done: false },
        { text: 'Launch first wave of 25 cold outreach emails to French companies', done: false },
        { text: 'Launch first wave of 25 cold outreach emails to US companies', done: false },
        { text: 'Follow up with non-responders after 7 days (second touchpoint)', done: false },
        { text: 'Set up Calendly link for demo/presentation calls with interested companies', done: false },
        { text: 'Send formal donation agreements and tax receipt templates upon pledge', done: false },
        { text: 'Expand campaign to remaining 50 companies in batches of 25/week', done: false },
        { text: 'Track raised total vs. €15,000 goal and update team weekly', done: false }
      ],
      assigneeIds: []
    },
    {
      order: 3,
      title: 'Golf Club Fundraising Gala',
      phase: 'Phase 3 — Events',
      color: '#f59e0b',
      status: 'planned',
      progress: 0,
      goal: 10000,
      goalLabel: '€10,000 Target',
      description: 'Organise a premium fundraising event at the Golf Club. Combine a golf tournament with a gala dinner to maximise donations and donor engagement.',
      startDate: new Date('2026-09-01'),
      endDate: new Date('2026-11-30'),
      steps: [
        { text: 'Book the Golf Club venue — confirm date, capacity, and catering', done: false },
        { text: 'Define event format: 4-ball golf tournament + gala dinner', done: false },
        { text: 'Create 3 ticket tiers: Player €200 · Table Sponsor €1,000 · Title Sponsor €3,000', done: false },
        { text: 'Design premium event brochures, sponsor boards and menus', done: false },
        { text: 'Set up online ticketing via HelloAsso or Eventbrite', done: false },
        { text: 'Send VIP invitations to 50+ high-net-worth individuals and corporate contacts', done: false },
        { text: 'Secure 2–3 major item donations for a live auction during the event', done: false },
        { text: 'Prepare a compelling 5-minute NGO impact presentation for the evening', done: false },
        { text: 'Set up a donation station with QR code for on-the-spot giving', done: false },
        { text: 'Recruit 8+ volunteers and brief them on event day logistics', done: false },
        { text: 'Arrange press or social media coverage (live Instagram/LinkedIn posts)', done: false },
        { text: 'Send personalised thank-you letters and tax receipts within 48 hours', done: false }
      ],
      assigneeIds: []
    }
  ]

  for (const m of milestones) {
    await addDoc(roadmapCol, {
      ...m,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    })
  }
}
