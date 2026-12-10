import { gql } from "@apollo/client"
import type { TypedDocumentNode } from "@graphql-typed-document-node/core"

export interface Skill {
  category: SkillCategory | null
  name: string | null
}

export interface SkillCategory {
  id: string
  name: string
  usageCount: number
  usages: SkillCategoryUsage[]
}

export interface SkillCategoryUsage {
  kind: "WORK_EXPERIENCE" | "PROJECT"
  title: string | null
  detail: string | null
  resourceIndex: number
  skillNames: string[]
}

export interface Project {
  title: string
  description: string | null
  year: string | null
  repositoryUrl: string | null
  liveDemoUrl: string | null
  skills: Skill[] | null
}

export interface Education {
  institution: string
  description: string | null
  degree: string | null
  location: string | null
  startDate: string | null
  endDate: string | null
}

export interface WorkExperience {
  company: string
  role: string
  startDate: string
  endDate: string | null
  location: string | null
  contractType: string | null
  description: string | null
  achievement: string | null
  skills: Skill[] | null
}

export interface Person {
  id: string
  firstName: string
  lastName: string
  email: string
  birthDate: string | null
  phoneNumber: string | null
  address: string | null
  linkedinUrl: string | null
  githubUrl: string | null
  portfolioUrl: string | null
  summary: string | null
  skills: string[]
  hobbies: string[] | null
  languages: string[] | null
  projects: Project[] | null
  educations: Education[] | null
  workExperiences: WorkExperience[] | null
}

export interface GetFirstProfileQuery {
  getFirstProfile: Pick<Person, "id"> | null
}

export interface GetPersonQuery {
  getPerson: Person | null
}

export interface GetPersonVariables {
  id: string
}

export interface GetSkillCategoriesQuery {
  skillCategories: SkillCategory[]
}

export interface CreateSkillCategoryMutation {
  createSkillCategory: SkillCategory
}

export interface CreateSkillCategoryVariables {
  name: string
}

// Requêtes GraphQL

export const GET_FIRST_PROFILE: TypedDocumentNode<GetFirstProfileQuery> = gql`
  query GetFirstProfile {
    getFirstProfile {
      id
    }
  }
`

export const GET_PERSON: TypedDocumentNode<GetPersonQuery, GetPersonVariables> =
  gql`
    query GetPerson($id: ID!) {
      getPerson(id: $id) {
        id
        firstName
        lastName
        email
        birthDate
        phoneNumber
        address
        linkedinUrl
        githubUrl
        portfolioUrl
        summary
        skills
        hobbies
        languages
        projects {
          title
          description
          year
          repositoryUrl
          liveDemoUrl
          skills {
            category {
              id
              name
            }
            name
          }
        }
        educations {
          institution
          description
          degree
          location
          startDate
          endDate
        }
        workExperiences {
          company
          role
          startDate
          endDate
          location
          contractType
          description
          achievement
          skills {
            category {
              id
              name
            }
            name
          }
        }
      }
    }
  `

export const GET_SKILL_CATEGORIES: TypedDocumentNode<GetSkillCategoriesQuery> =
  gql`
    query GetSkillCategories {
      skillCategories {
        id
        name
        usageCount
        usages {
          kind
          title
          detail
          resourceIndex
          skillNames
        }
      }
    }
  `

export const CREATE_SKILL_CATEGORY: TypedDocumentNode<
  CreateSkillCategoryMutation,
  CreateSkillCategoryVariables
> = gql`
  mutation CreateSkillCategory($name: String!) {
    createSkillCategory(name: $name) {
      id
      name
    }
  }
`

export const DELETE_SKILL_CATEGORY = gql`
  mutation DeleteSkillCategory($id: ID!) {
    deleteSkillCategory(id: $id)
  }
`

export const UPDATE_SKILL_CATEGORY = gql`
  mutation UpdateSkillCategory($id: ID!, $name: String!) {
    updateSkillCategory(id: $id, name: $name) {
      id
      name
    }
  }
`

export const MERGE_SKILL_CATEGORIES = gql`
  mutation MergeSkillCategories($sourceId: ID!, $targetId: ID!) {
    mergeSkillCategories(sourceId: $sourceId, targetId: $targetId) {
      id
      name
    }
  }
`

export const UPDATE_PERSON = gql`
  mutation UpdatePerson($id: ID!, $input: PersonInput!) {
    updatePerson(id: $id, input: $input) {
      id
      firstName
      lastName
      email
      birthDate
      phoneNumber
      address
      linkedinUrl
      githubUrl
      portfolioUrl
      summary
      hobbies
      languages
    }
  }
`

export const ADD_WORK_EXPERIENCE = gql`
  mutation AddWorkExperience($profileId: ID!, $input: WorkExperienceInput!) {
    addWorkExperience(profileId: $profileId, input: $input) {
      id
      workExperiences {
        company
        role
        startDate
        endDate
        location
        contractType
        description
        achievement
        skills {
          category {
            id
            name
          }
          name
        }
      }
    }
  }
`

export const UPDATE_WORK_EXPERIENCE = gql`
  mutation UpdateWorkExperience(
    $profileId: ID!
    $index: Int!
    $input: WorkExperienceInput!
  ) {
    updateWorkExperience(profileId: $profileId, index: $index, input: $input) {
      id
      workExperiences {
        company
        role
        startDate
        endDate
        location
        contractType
        description
        achievement
        skills {
          category {
            id
            name
          }
          name
        }
      }
    }
  }
`

export const REMOVE_WORK_EXPERIENCE = gql`
  mutation RemoveWorkExperience($profileId: ID!, $index: Int!) {
    removeWorkExperience(profileId: $profileId, index: $index) {
      id
      workExperiences {
        company
        role
        startDate
        endDate
        location
        contractType
        description
        achievement
        skills {
          category {
            id
            name
          }
          name
        }
      }
    }
  }
`

export const ADD_EDUCATION = gql`
  mutation AddEducation($profileId: ID!, $input: EducationInput!) {
    addEducation(profileId: $profileId, input: $input) {
      id
      educations {
        institution
        description
        degree
        location
        startDate
        endDate
      }
    }
  }
`

export const UPDATE_EDUCATION = gql`
  mutation UpdateEducation(
    $profileId: ID!
    $index: Int!
    $input: EducationInput!
  ) {
    updateEducation(profileId: $profileId, index: $index, input: $input) {
      id
      educations {
        institution
        description
        degree
        location
        startDate
        endDate
      }
    }
  }
`

export const REMOVE_EDUCATION = gql`
  mutation RemoveEducation($profileId: ID!, $index: Int!) {
    removeEducation(profileId: $profileId, index: $index) {
      id
      educations {
        institution
        description
        degree
        location
        startDate
        endDate
      }
    }
  }
`

export const ADD_PROJECT = gql`
  mutation AddProject($profileId: ID!, $input: ProjectInput!) {
    addProject(profileId: $profileId, input: $input) {
      id
      projects {
        title
        description
        repositoryUrl
        liveDemoUrl
        skills {
          category {
            id
            name
          }
          name
        }
        year
      }
    }
  }
`

export const UPDATE_PROJECT = gql`
  mutation UpdateProject($profileId: ID!, $index: Int!, $input: ProjectInput!) {
    updateProject(profileId: $profileId, index: $index, input: $input) {
      id
      projects {
        title
        description
        repositoryUrl
        liveDemoUrl
        skills {
          category {
            id
            name
          }
          name
        }
        year
      }
    }
  }
`

export const REMOVE_PROJECT = gql`
  mutation RemoveProject($profileId: ID!, $index: Int!) {
    removeProject(profileId: $profileId, index: $index) {
      id
      projects {
        title
        description
        repositoryUrl
        liveDemoUrl
        skills {
          category {
            id
            name
          }
          name
        }
        year
      }
    }
  }
`
