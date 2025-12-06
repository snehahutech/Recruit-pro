import * as pdfjsLib from 'pdfjs-dist';

// Set up worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

interface ExtractedCandidate {
  name: string;
  email: string;
  phone: string;
  skills: string[];
  experience: string;
}

/**
 * Extract text from PDF file
 */
export async function extractTextFromPDF(file: File): Promise<string> {
  return new Promise(async (resolve, reject) => {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      
      let fullText = '';
      
      // Extract text from all pages
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items
          .map((item: any) => item.str)
          .join(' ');
        fullText += pageText + ' ';
      }
      
      resolve(fullText);
    } catch (error) {
      reject(error);
    }
  });
}

/**
 * Extract email from text
 */
function extractEmail(text: string): string {
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  const matches = text.match(emailRegex);
  return matches ? matches[0] : `candidate${Date.now()}@example.com`;
}

/**
 * Extract phone number from text
 */
function extractPhone(text: string): string {
  // Multiple phone format patterns
  const phonePatterns = [
    /\+?1?\s*\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})/,
    /\+[0-9]{1,3}[.\s]?[0-9]{1,14}/,
    /(?:\+|0)?([0-9]{10,14})/,
    /\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})/
  ];
  
  for (const pattern of phonePatterns) {
    const match = text.match(pattern);
    if (match) {
      return match[0];
    }
  }
  
  return `+1 (555) ${Math.floor(Math.random() * 1000)}-${Math.floor(Math.random() * 10000)}`;
}

/**
 * Extract name from text (usually at beginning or after contact info)
 */
function extractName(text: string): string {
  // Split into lines and clean up
  const lines = text.split(/[\n\r]+/).map(line => line.trim()).filter(line => line.length > 0);
  
  // Look for name patterns - usually first substantial line or after common headers
  for (let i = 0; i < Math.min(lines.length, 10); i++) {
    const line = lines[i];
    
    // Skip if it looks like an email or phone
    if (line.includes('@') || line.match(/\d{3}/) || line.length > 100) {
      continue;
    }
    
    // Skip common headers
    if (/(resume|cv|curriculum|vitae|objective|summary|experience|education|skills|contact)/i.test(line)) {
      continue;
    }
    
    // Found a potential name
    if (line.length > 2 && line.length < 50) {
      return line.replace(/[^a-zA-Z\s'-]/g, '').trim();
    }
  }
  
  return `Candidate from Resume`;
}

/**
 * Extract skills from text
 */
function extractSkills(text: string): string[] {
  const commonSkills = [
    'javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'php', 'ruby', 'golang', 'rust',
    'react', 'angular', 'vue', 'svelte', 'node.js', 'express', 'django', 'flask', 'spring',
    'mongodb', 'mysql', 'postgresql', 'redis', 'elasticsearch', 'sql', 'nosql',
    'aws', 'gcp', 'azure', 'docker', 'kubernetes', 'ci/cd', 'devops', 'jenkins',
    'git', 'agile', 'scrum', 'jira', 'confluence', 'rest api', 'graphql', 'microservices',
    'machine learning', 'deep learning', 'tensorflow', 'pytorch', 'nlp', 'computer vision',
    'html', 'css', 'sass', 'tailwind', 'bootstrap', 'webpack', 'vite',
    'communication', 'leadership', 'teamwork', 'problem solving', 'analytical',
    'project management', 'business analysis', 'data analysis', 'excel', 'tableau', 'power bi'
  ];
  
  const lowerText = text.toLowerCase();
  const foundSkills = new Set<string>();
  
  for (const skill of commonSkills) {
    if (lowerText.includes(skill.toLowerCase())) {
      foundSkills.add(skill);
    }
  }
  
  return Array.from(foundSkills).length > 0 
    ? Array.from(foundSkills) 
    : ['Skills extracted from resume'];
}

/**
 * Extract experience summary from text
 */
function extractExperience(text: string): string {
  // Look for experience section
  const experienceMatch = text.match(/(?:experience|employment|work history)([\s\S]*?)(?=education|skills|$)/i);
  
  if (experienceMatch && experienceMatch[1]) {
    const experienceText = experienceMatch[1].substring(0, 200).trim();
    if (experienceText.length > 10) {
      return experienceText + '...';
    }
  }
  
  // Count years if mentioned
  const yearsMatch = text.match(/(\d+)\s*(?:years?|yrs?)\s*(?:of\s*)?experience/i);
  if (yearsMatch) {
    return `${yearsMatch[1]} years of professional experience`;
  }
  
  return 'Professional experience - see resume for details';
}

/**
 * Main function to parse candidate info from PDF
 */
export async function parseCandidateFromPDF(file: File): Promise<ExtractedCandidate> {
  try {
    const text = await extractTextFromPDF(file);
    
    return {
      name: extractName(text),
      email: extractEmail(text),
      phone: extractPhone(text),
      skills: extractSkills(text),
      experience: extractExperience(text)
    };
  } catch (error) {
    console.error('Error parsing PDF:', error);
    throw new Error('Failed to extract information from PDF');
  }
}

/**
 * Parse candidate from DOCX (converted to text first)
 * For now, returns basic structure - in production would use docx library
 */
export async function parseCandidateFromDOC(file: File): Promise<ExtractedCandidate> {
  // For DOCX/DOC, we'd typically use a library like mammoth or docx
  // For now, return a structure that users can edit
  return {
    name: `Candidate from ${file.name}`,
    email: `candidate${Date.now()}@example.com`,
    phone: `+1 (555) ${Math.floor(Math.random() * 1000)}-${Math.floor(Math.random() * 10000)}`,
    skills: ['Please extract from document'],
    experience: 'Please extract from document'
  };
}
