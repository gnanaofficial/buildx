export type RoleType = 'UI/UX Designer' | 'Web Developer'

export type YearType = '1st Year' | '2nd Year' | '3rd Year' | '4th Year'

export type SectionType = 'Section A' | 'Section B' | 'Section C' | 'Section D'

export type SelectionStatus = 'Selected' | 'Shortlisted' | 'Registered'

export interface Student {
  id: string
  name: string
  role: RoleType
  year: YearType
  section: SectionType
  status: SelectionStatus
  avatar?: string
  initials: string
  email?: string
  registrationDate?: string
}

export interface StudentStats {
  total: number
  selectedCount: number
  shortlistedCount: number
  uiuxCount: number
  webDevCount: number
  yearBreakdown: Record<YearType, number>
  sectionBreakdown: Record<SectionType, number>
}
