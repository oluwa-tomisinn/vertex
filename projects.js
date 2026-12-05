/* Vertex Engineering &amp; Design — portfolio & drawing-set data
   NOTE: Images and PDF references below are PLACEHOLDERS.
   Replace with approved Vertex project materials before publishing. */

const PROJECTS=[
  {
    slug:'residential-addition-remodel',
    title:'Residential Addition & Remodel Set',
    location:'Texas',
    category:'residential',
    categoryLabel:'Residential Additions & Remodels',
    type:'Residential modification',
    scope:'Existing-condition documentation, proposed floor plans, and permit drawing coordination for a residential remodel and room addition.',
    services:['Architectural drawings','Building permit drawing set','Plan-check revisions'],
    status:'Completed',
    featured:true,
    images:[
      {src:'assets/royse-floorplans.png',label:'A-101 / FLOOR PLANS',alt:'Existing and proposed residential floor plans (placeholder preview)'}
    ],
    pdf:'assets/plans/residential-permit-set.pdf'
  },
  {
    slug:'new-residential-construction',
    title:'New Residential Construction Package',
    location:'Texas',
    category:'residential',
    categoryLabel:'New Residential Construction',
    type:'New construction — multi-unit residential',
    scope:'Coordinated architectural and site documentation for new residential construction, including cover sheet, site plan, and permit submission package.',
    services:['Architectural drawings','Building permit drawing set','Site documentation'],
    status:'Completed',
    featured:false,
    images:[
      {src:'assets/laporte-cover.png',label:'G-001 / COVER SHEET',alt:'New residential construction cover sheet (placeholder preview)'},
      {src:'assets/laporte-siteplan.png',label:'C-101 / SITE PLAN',alt:'Residential site plan drawing (placeholder preview)'}
    ],
    pdf:'assets/plans/residential-permit-set.pdf'
  },
  {
    slug:'commercial-interior-buildout',
    title:'Commercial Interior Buildout — Permit Drawings',
    location:'Texas',
    category:'commercial',
    categoryLabel:'Commercial Interior Buildouts',
    type:'Commercial tenant improvement',
    scope:'Permit documentation for a commercial remodel and interior buildout, prepared for jurisdictional review and plan-check response.',
    services:['Building permit drawing set','Architectural drawings','Permit resubmittals'],
    status:'Completed',
    featured:true,
    images:[
      {src:'assets/royse-cover.png',label:'G-001 / COVER SHEET',alt:'Commercial remodel permit cover sheet (placeholder preview)'},
      {src:'assets/royse-schedules.png',label:'D-102 / SCHEDULES',alt:'Window, door and header schedules (placeholder preview)'}
    ],
    pdf:'assets/plans/residential-permit-set.pdf'
  },
  {
    slug:'structural-drawing-set',
    title:'Structural Drawing Set — Foundation & Framing',
    location:'Texas',
    category:'structural',
    categoryLabel:'Structural Engineering Drawings',
    type:'Structural documentation & engineering coordination',
    scope:'Foundation, footing, beam and framing documentation prepared in coordination with a qualified structural engineer for review and sealing.',
    services:['Structural drawings','Engineering coordination','Connection details & schedules'],
    status:'Completed',
    featured:true,
    images:[
      {src:'assets/royse-structural.png',label:'S-101 / STRUCTURAL DETAILS',alt:'Structural foundation and framing details (placeholder preview)'}
    ],
    pdf:'assets/plans/structural-drawing-set.pdf'
  },
  {
    slug:'mep-life-safety-plans',
    title:'MEP & Life Safety Documentation',
    location:'Texas',
    category:'mep',
    categoryLabel:'MEP & Life Safety Plans',
    type:'MEP coordination & life-safety documentation',
    scope:'Mechanical, electrical, plumbing layouts and life-safety / egress documentation coordinated with architectural and structural drawings.',
    services:['MEP drawings','Life safety & code documentation','Cross-discipline coordination'],
    status:'In progress',
    featured:false,
    images:[
      {src:'assets/royse-schedules.png',label:'M/E/P-101 / COORDINATION',alt:'MEP coordination drawing sheet (placeholder preview — to be replaced with approved sample)'}
    ],
    pdf:'assets/plans/mep-life-safety-set.pdf'
  },
  {
    slug:'permit-revision-resubmittal',
    title:'Permit Revision & Plan-Check Response',
    location:'Texas',
    category:'revisions',
    categoryLabel:'Permit Revisions & Resubmittals',
    type:'Plan-check corrections & resubmittal',
    scope:'Revised drawing set addressing jurisdictional plan-check comments, with updated grading, drainage, and permit documentation.',
    services:['Plan-check revisions','Permit resubmittals','Redline corrections'],
    status:'Completed',
    featured:false,
    images:[
      {src:'assets/laporte-grading.png',label:'C-102 / GRADING & DRAINAGE',alt:'Revised grading and drainage plan (placeholder preview)'}
    ],
    pdf:'assets/plans/residential-permit-set.pdf'
  }
];

/* Drawing sets listed on the Plan Review page.
   Drop the matching PDF files into assets/plans/ and they appear automatically. */
const PLAN_SETS=[
  {id:'residential-permit-set',title:'Residential Permit Drawing Set',subtitle:'Floor plans, elevations, details & permit sheets',file:'assets/plans/residential-permit-set.pdf',downloadable:false},
  {id:'structural-drawing-set',title:'Structural Drawing Set',subtitle:'Foundation, framing, connections & schedules',file:'assets/plans/structural-drawing-set.pdf',downloadable:false},
  {id:'mep-life-safety-set',title:'MEP & Life Safety Set',subtitle:'Mechanical, electrical, plumbing & egress sheets',file:'assets/plans/mep-life-safety-set.pdf',downloadable:false}
];
