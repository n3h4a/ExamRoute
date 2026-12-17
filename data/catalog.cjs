const vm='https://vmou.ac.in/sites/default/files/2024-08-notices-temp/Examination.pdf'
const directory='https://www.examstay.com/CenterDetails.php?center='
const venues=[
['iON Digital Zone iDZ Sitapura 2','Gate 2, SP-1013 B (i), Phase III, Sitapura Industrial Area, 302022','RRB Ajmer · Dec 2025','https://rrbajmer.gov.in/Upload_PDF/Notice%20dated%2021122025-639019415373193197.pdf#page=1','RRB named Gate 2 and centre code 41683 for an affected shift on 21 Dec 2025. Confirm your own gate and shift.',null,'41683'],
['Pooja Seva Shiksha Samiti Institute of College','IP Phase IV, Goner Road, Sitapura','ExamStay directory',directory+'Pooja+Seva+Shiksha+Samiti+Institute+Of+College','Check for Phase IV on your card. This is a different venue from iDZ.'],
['LBS P.G. College','Devi Shankar Tiwari Marg, Tilak Nagar, near Raja Park, 302004','VMOU archive',vm,null,null,'448','https://lbscollege.com/contact'],
['J.D. PG College','D-859, Siddharth Nagar, Sawai Gatore, behind NWR Railway Office, Malviya Nagar','VMOU archive',vm],
['PG School of Commerce','University of Rajasthan, JLN Marg','VMOU archive',vm,'Check the department name before choosing a campus map result.'],
['School of Humanities','University of Rajasthan','VMOU archive',vm,'Confirm the building with the university. A campus pin alone is insufficient.'],
['VMOU Regional Centre','JLN Marg','VMOU archive',vm],
['Prem Niketan Senior Secondary School','Jawahar Circle, 302017','JVBI January 2026','https://www.jvbi.ac.in/dde/pdf/exam/2025/DISTANCE_EXAM_CENTRE_CODE_LIST_JANUARY_2026.pdf'],
['MM Queens College','Near LIS School, Shipra Path, Mansarovar','ExamStay directory',directory+'MM+Queens+College+Jaipur'],
['Maharishi Arvind Institute of Engineering & Technology','Sector 7, Mansarovar','ExamStay directory',directory+'Maharishi+Arvind+Institute+Of+Engineering+%26+Technology']
]
// Extra fields: neighbourhood, search aliases, optional campus address source.
const rtu='https://www.rtu.ac.in/index/viewdata.php?page=BTech--B-Arch-Exam-Centres22'
const ru='https://examportal.uniraj.ac.in/circular/notice/471-28oct26.pdf#page=8'
const originalAreas=['Sitapura','Sitapura','Tilak Nagar','Malviya Nagar','JLN Marg','University of Rajasthan','JLN Marg','Jawahar Circle','Mansarovar','Mansarovar']
venues.forEach((row,i)=>row[5]=originalAreas[i])
const engineering=[
 ['Compucom Institute of Information Technology & Management','Sitapura','SP-5, 5-A, EPIP, RIICO Industrial Area, 302022','CIITM'],
 ['Anand International College of Engineering','Kanota','Agra Road, near Kanota, 303012','AICE'],
 ['Poornima College of Engineering','Sitapura','ISI-6, Goner Road, near Mahatma Gandhi Hospital, 302022','PCE'],
 ['Global Institute of Technology','Sitapura','ITS-1, IT Park, EPIP, 302022','GIT'],
 ['Aayojan School of Architecture','Sitapura','ISI-4, RIICO Institutional Area, 302022','ASA'],
 ['Poornima Institute of Engineering & Technology','Sitapura','ISI-2, Goner Road, RIICO Industrial Area','PIET'],
 ['Jaipur Engineering College & Research Centre','Sitapura','Shri Ram Ki Nangal, Tonk Road','JECRC'],
 ['Swami Keshwanand Institute of Technology, Management & Gramothan','Jagatpura','Ramnagaria, 302025','SKIT'],
 ['Yagyavalkya Institute of Technology','Sitapura','IP-1, Phase IV, YIT Lane, opposite Chokhi Dhani, Tonk Road, 302022','YIT'],
 ['Arya College of Engineering & IT','Kukas','SP-42, Industrial Area, Delhi Road','ACEIT Information Technology'],
 ['Shankara Institute of Technology','Kukas','SP-44, RIICO Industrial Area, Delhi Road, 303101','SIT'],
 ['Jaipur Engineering College','Kukas','SP-43, RIICO Industrial Area','JEC'],
 ['Arya Institute of Engineering & Technology','Kukas','SP-40, Industrial Area, Delhi Road, 303101','AIET'],
 ['Rajasthan Institute of Engineering & Technology','Bhankrota','Ajmer Road, 302026','RIET']
]
const campuses={
  CIITM:'https://compucom.ac.in/contact-us.php',
  AICE:'https://anandice.ac.in/contact-us/',
  PCE:'https://www.poornima.org/contact-us/',
  PIET:'https://www.piet.poornima.org/PIET_NAAC_SSR/NAAC/NAAC_Second_Cycle.pdf#page=13',
  GIT:'https://gitjaipur.com/wp-content/uploads/2023/03/AQAR-2021-22.pdf#page=6',
  ASA:'https://www.aayojan.edu.in/contact-us/',
  JECRC:'https://jecrcfoundation.com/contact-us/',
  SKIT:'https://www.skit.ac.in/images/appliedsciences-flies/REPORT_Induction__Program__Session_2023-24.pdf#page=11',
  ACEIT:'https://www.aryacollege.in/contact-us/',
  JEC:'https://www.jeckukas.org.in/brocher.pdf#page=1',
  RIET:'https://www.rietjaipur.ac.in/wp-content/uploads/2025/03/GRIEVANCE-REDRESSAL-COMMITTEE.pdf#page=1'
}
const pinConflicts={JECRC:['303905','302022'],ACEIT:['303101','302028'],JEC:['303101','302028']}
for(const [name,area,address,alias] of engineering){
  const key=alias.split(' ')[0]
  const pins=pinConflicts[key]
  const note=pins?'PIN conflict. RTU lists '+pins[0]+' and the campus lists '+pins[1]+'. Both PINs are omitted from directions. Confirm with the exam authority before travelling.':
    'BTech / BArch odd semester listing. Confirm the campus and building on your admit card.'
  venues.push([name,area+', '+address,'RTU · 2026–27',rtu,note,area,alias,campuses[key],pins])
}
// The university groups colleges by exam area. Use named localities rather than
// treating the university's administrative group as a street address.
const colleges=[
 [382,'Gyandeep Mahavidyalaya','Luniyawas','Goner Road'],
 [829,'Shree Maharaja Vinayak College','Agra Road','Meena Paldi'],
 [431,'Agrawal College','Agrasen Katla','Maharaja Agrasen Marg','https://www.agrawalpgcollege.in/courses/b-com-college-in-jaipur/'],
 [847,'Maheshwari College of Commerce and Arts Mahila Mahavidyalaya','Pratap Nagar','S-5'],
 [439,'DCS PG College','Sanganer','Raghunathpura, Ratalya, Diggi Road'],
 [421,'SS Jain Subodh Girls College, Sanganer','Sanganer'],
 [449,'Podar International College','Mansarovar'],
 [413,'Akashdeep Mahila Mahavidyalaya','Mansarovar'],
 [414,'Vedic Balika Mahavidyalaya','Mansarovar'],
 [742,"St. Wilfred's College for Girls",'Mansarovar'],
 [433,'Stani Memorial College','Mansarovar'],
 [435,"St. Wilfred's College",'Mansarovar'],
 [389,'Tagore PG Girls College','Vaishali Nagar'],
 [679,'Rajasthan Girls College','Murlipura','Keshav Nagar'],
 [418,'Rawat Mahila Mahavidyalaya','Ajmer Road','Karni Vihar'],
 [464,'Vivek Mahavidyalaya','Kalwar'],
 [678,'New Adarsh College','Jhotwara'],
 [1218,'Bharat College','Hanuman Nagar II'],
 [388,'Sant Jaya Charya Girls College','Shastri Nagar'],
 [423,'Biyani Girls College','Vidyadhar Nagar','Sector 3, Mall Road, 302039','https://www.biyanicolleges.org/contact-us/'],
 [427,'Shri Khandelwal Vaish College','Shastri Nagar'],
 [399,'Vedic Kanya Mahavidyalaya','Raja Park'],
 [379,"University Maharani's College",'Ram Singh Road','','https://www.uniraj.ac.in/MaharaniCollege/pages/contact.html'],
 [394,'Kanoria PG Mahila Mahavidyalaya','Bapu Nagar','JLN Marg, near Gandhi Circle, 302004','https://kanoriacollege.in/wp-content/uploads/NOTICE-BOARDS-PHOTOGRAPHS.pdf#page=3'],
 [872,'Mahaveer College of Commerce','C-Scheme','Mahaveer Marg'],
 [409,'Dr BR Ambedkar PG College','Mahesh Nagar'],
 [459,'SS Jain Subodh PG College','Rambagh','Rambagh Circle, 302004','https://subodhpgcollege.com/Contact_Us'],
 [419,'SS Jain Subodh Girls College, Rambagh','Rambagh'],
 [482,'University PG School of Social Sciences','University of Rajasthan']
]
for(const [code,name,area,road,source] of colleges){
  venues.push([name,[area,road].filter(Boolean).join(', '),'Uniraj · College '+code,ru,
    'University exam college list for 2027. This is a college code, not a gate or confirmed exam assignment. Check your full address.',area,String(code),source])
}
module.exports={venues,rtu,ru,vm,shortNames:engineering.map(row=>row[3].split(' ')[0].toLowerCase())}
