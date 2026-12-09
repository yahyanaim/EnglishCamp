export const adminNavigation = [
  {id:'dashboard',label:'Dashboard',group:'Overview',icon:'dashboard',description:'Registrations, learning activity and admissions in one workspace.'},
  {id:'analytics',label:'Analytics',group:'Overview',icon:'analytics',description:'Explore recorded course engagement, practice stages and quiz performance.'},
  {id:'learners',label:'Learners',group:'Learners',icon:'users',description:'Find online profiles, review recorded progress and manage access.'},
  {id:'certificates',label:'Certificates',group:'Learners',icon:'review',description:'Certificates issued after the final test of the 6-month programme: search by ID or name, and revoke one if needed.'},
  {id:'final-exam',label:'Final exam',group:'Learners',icon:'trophy',description:'Approve the end-of-programme papers, set the price and pass rule, and confirm results before certificates are issued.'},
  {id:'content',label:'Content',group:'Learning',icon:'audio',description:'Review, publish and level reading passages and listening lessons, including VOA imports.'},
  {id:'plan-links',label:'Plan links',group:'Learning',icon:'review',description:'Every step of the 6-month plans and the page it opens: missing pages, broken links, and a pause for any link that needs fixing.'},
  {id:'achievements',label:'Achievements',group:'Learning',icon:'trophy',description:'Understand earned badges and recorded awards across the platform.'},
  {id:'invitations',label:'Invitations',group:'Operations',icon:'ticket',description:'Welcome learners at a pace your platform can support.'},
  {id:'membership',label:'Membership',group:'Operations',icon:'card',description:'Track paid members, free trials and PayPal renewals, and extend free access when needed.'},
  {id:'usage',label:'Usage limits',group:'Operations',icon:'gauge',description:'See today’s coach, pronunciation and audio usage, and set the daily caps that protect your free tiers.'},
  {id:'infrastructure',label:'Infrastructure',group:'Operations',icon:'server',description:'Check the database, configured services and available request counters.'},
  {id:'security',label:'Security',group:'Security',icon:'shield',description:'Review access protections, response counters and administrator sessions.'},
  {id:'settings',label:'Settings',group:'Security',icon:'settings',description:'Manage your administrator profile, admissions and workspace preferences.'},
] as const;
export const adminGroups = ['Overview','Learners','Learning','Operations','Security'];
