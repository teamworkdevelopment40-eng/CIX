(() => {
  const {S,V,A,E,pill,modal,requestWithFeedback,skillTerms,matchTerms,sortedMatches}=window.CIX;
  const $v=id=>document.getElementById(id)?.value||'';
  const today=()=>new Date().toISOString().slice(0,10);
  const statusText=r=>r.status=='approved'?'Approved':r.status=='rejected'?'Not approved':'Awaiting review';
  const statusColor=r=>r.status=='approved'?'t':r.status=='rejected'?'x':'a';
  const ftime=value=>new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeStyle:'short',timeZone:'Africa/Freetown'}).format(new Date(Number(value)))+' GMT';
  const cixDateTime=value=>{const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Freetown',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(Number(value))),p={};parts.forEach(x=>p[x.type]=x.value);return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`};
  const escIcs=value=>String(value||'').replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');
  const fitFor=(profile,needs)=>{
    const required=skillTerms(needs);
    if(!required.length)return {score:0,matched:[],coverage:0,evidence:0};
    const skills=matchTerms((profile.skills||[]).join(' '),required);
    const evidenceTerms=matchTerms((profile.portfolio||[]).map(p=>`${p.title||''} ${p.description||''}`).join(' '),required);
    const coverage=skills.matched.length/required.length;
    const evidence=evidenceTerms.matched.length/required.length;
    return {score:Math.min(100,Math.round(coverage*80+evidence*20)),matched:skills.matched,evidence:evidenceTerms.matched,coverage:Math.round(coverage*100)};
  };
  const fitRing=(score)=>`<span class="match-score" style="--fit:${score}%"><span>${score}%</span></span>`;

  V.teams=()=>{
    const challenges=(S.challenges||[]).filter(c=>!c.d||c.d=='TBC'||c.d>=today()),selected=challenges.find(c=>String(c.id)==String(S.matchChallengeId))||challenges[0];
    const required=skillTerms(selected&&selected.sk),mine=skillTerms(S.skills||[]),missing=required.filter(x=>!mine.includes(x)),needs=missing.length?missing:required;
    const peers=(S.talent||[]).filter(p=>p.uid!=S.user.uid).map(item=>({item,fit:fitFor(item,needs)})).filter(x=>x.fit.score>0).sort((a,b)=>b.fit.score-a.fit.score||String(a.item.n||'').localeCompare(String(b.item.n||'')));
    const teams=(S.teams||[]).map(item=>({item,fit:fitFor({skills:String(item.skills||'').split(/[;,|]/),portfolio:item.portfolio||[]},needs)})).sort((a,b)=>b.fit.score-a.fit.score);
    const selector=challenges.length?`<label for="matchChallengeSelect">Choose a challenge</label><select id="matchChallengeSelect">${challenges.map(c=>`<option value="${E(c.id)}" ${selected&&String(c.id)==String(selected.id)?'selected':''}>${E(c.t)}</option>`).join('')}</select>`:'<div class="dash-empty">Published opportunities will appear here when available.</div>';
    const peerCards=peers.map(({item,fit})=>`<article class="card"><div class="feature-row">${fitRing(fit.score)}<div class="feature-row-main"><b>${E(item.n||'CIX student')}</b><small>Opted-in student profile · ${fit.coverage}% of requested skills</small></div></div><div class="feature-tags">${(item.skills||[]).map(s=>pill(s)).join(' ')||'<span class="sub">No listed skills</span>'}</div><p class="sub">Skill overlap: ${E(fit.matched.join(', ')||'none')}${fit.evidence.length?` · Project evidence: ${E(fit.evidence.join(', '))}`:''}</p><button class="btn s" data-a="teamIntro" data-v="${E(item.uid)}">${S.role=='Student'&&S.verificationStatus!='verified'?'Verify to request':'Request introduction'}</button></article>`).join('');
    const teamCards=teams.map(({item,fit})=>`<article class="card"><div class="feature-row">${fitRing(fit.score)}<div class="feature-row-main"><b>${E(item.name||'Published team')}</b><small>${fit.coverage}% skill coverage for this challenge</small></div></div><p class="sub mt">${E(item.skills||'No skills listed')}</p><button class="btn s" data-a="join" data-v="${E(item.id)}">${S.role=='Student'&&S.verificationStatus!='verified'?'Verify to request':'Request to join'}</button></article>`).join('');
    return `<div class="pg"><section class="feature-hero"><h3>Smart team matching</h3><p>Find opted-in collaborators whose skills and project experience complement your challenge. Fit combines up to 80% listed-skill coverage with up to 20% project evidence. Scores are transparent recommendations, not AI decisions or judgments of a student's ability.</p><div class="feature-kpis"><div class="feature-kpi"><b>${required.length}</b><small>challenge skills</small></div><div class="feature-kpi"><b>${peers.length}</b><small>opted-in matches</small></div><div class="feature-kpi"><b>${teams.length}</b><small>published teams</small></div></div></section><h2>Team Hub</h2><p class="sub">Recommendations use only skills and portfolio details shared by the student.</p><section class="card mt">${selector}${selected&&needs.length?`<p class="sub mt">${missing.length?'Looking for complementary skills: '+E(missing.join(', ')):'Your listed skills cover this challenge; find peers with additional project experience.'}</p>`:''}</section><h3 class="mt">Recommended collaborators</h3>${peerCards?`<div class="feature-grid mt">${peerCards}</div>`:'<div class="card mt">No opted-in profiles match this challenge yet. Students control whether they appear here.</div>'}<h3 class="mt">Published teams</h3>${teamCards?`<div class="feature-grid mt">${teamCards}</div>`:'<div class="card mt">No published teams are available yet.</div>'}</div>`;
  };

  V.mentors=()=>{
    const accepted=(S.apps||[]).filter(a=>a.uid==S.user.uid&&a.st=='Accepted'),needs=accepted.flatMap(a=>[a.skills,a.t,a.solutionTitle,a.outcome]);
    const mentors=sortedMatches(S.mentors||[],needs.length?needs:S.skills,m=>[m.specialty,m.skills,m.name].filter(Boolean).join(' '));
    const assigned=S.role=='Mentor',requestSource=assigned?S.mentorRequests:S.myRequests;
    const requests=(requestSource||[]).filter(r=>r.type=='mentor').sort((a,b)=>(b.at||0)-(a.at||0));
    const history=requests.length?`<section class="card mt"><div class="row"><div><h3>${assigned?'Sessions assigned to me':'My mentoring sessions'}</h3><p class="sub">Requests and confirmed sessions update here in real time.</p></div><span class="dash-count-chip"><b>${requests.length}</b> requests</span></div><div class="evidence-list">${requests.map(r=>`<article class="evidence-item"><div class="row"><b>${E(assigned?r.n||'Student request':r.d&&r.d.name||'Mentor request')}</b>${pill(r.status=='approved'&&r.scheduledAt?'Scheduled':statusText(r),r.status=='approved'?'t':statusColor(r))}</div>${r.d&&r.d.challenge?`<p class="sub">Project: ${E(r.d.challenge)}</p>`:''}${r.d&&r.d.focus?`<p>${E(r.d.focus)}</p>`:''}${r.d&&r.d.preferredAt?`<p class="sub">Preferred: ${E(ftime(r.d.preferredAt))} · ${E(r.d.meetingMode||'format not selected')}</p>`:''}${r.scheduledAt?`<p><b>Confirmed session:</b> ${E(ftime(r.scheduledAt))} · ${E(r.meetingMode||'online')}</p>${r.meetingLink&&String(r.meetingLink).toLowerCase().startsWith('https://')?`<p><a href="${E(r.meetingLink)}" target="_blank" rel="noopener noreferrer">Open meeting link</a></p>`:''}<button class="btn o s calendar-link" data-a="addBookingToCalendar" data-v="${E(r.id)}">Add to calendar</button>`:''}</article>`).join('')}</div></section>`:'';
    const cards=mentors.map(({item:m,match})=>`<article class="card"><div class="feature-row"><span class="av">${E((m.name||'?')[0])}</span><div class="feature-row-main"><b>${E(m.name||'CIX mentor')}</b><small>${E(m.specialty||m.skills||'Published mentor profile')}</small></div>${match.score?pill(match.score+' matched terms','t'):''}</div><p class="sub mt">${E(match.matched.length?'Relevant expertise: '+match.matched.join(', '):'Review the mentor profile to assess fit.')}</p><button class="btn s" data-a="book" data-v="${E(m.id)}">${S.role=='Student'&&S.verificationStatus!='verified'?'Verify to request':'Request a session'}</button></article>`).join('');
    return `<div class="pg"><section class="feature-hero"><h3>Mentor sessions, with a plan</h3><p>Choose a preferred time and format. CIX will confirm the session, and approved bookings can be added to your calendar.</p><div class="feature-kpis"><div class="feature-kpi"><b>${mentors.length}</b><small>published mentors</small></div><div class="feature-kpi"><b>${requests.filter(r=>r.status!='approved'&&r.status!='rejected').length}</b><small>awaiting review</small></div><div class="feature-kpi"><b>${requests.filter(r=>r.scheduledAt).length}</b><small>scheduled sessions</small></div></div></section><h2>Mentor matching</h2><p class="sub">Matches are suggestions based on your skills and accepted-project needs.</p>${cards?`<div class="feature-grid mt">${cards}</div>`:'<div class="card mt">No mentor profiles have been published yet.</div>'}${history}</div>`;
  };

  A.book=async value=>{
    if(!['Student','Lecturer'].includes(S.role)){CIX.toast('Mentor session requests are available to students and tutors.');return}
    if(S.role=='Student'&&S.verificationStatus!='verified'){CIX.toast('CIX administrator approval is required before requesting a mentor session.');CIX.go('trust');return}
    const mentor=(S.mentors||[]).find(m=>String(m.id)==String(value))||(S.mentors||[])[Number(value)];
    if(!mentor){CIX.toast('This mentor is no longer available.');return}
    const apps=(S.apps||[]).filter(a=>a.uid==S.user.uid&&a.st=='Accepted');
    const modalHtml=`<h3>Request a session with ${E(mentor.name||'this mentor')}</h3><p class="sub">Choose a preferred time in Sierra Leone time (GMT). The mentor or CIX coordinator will confirm the appointment.</p>${apps.length?`<label for="mentorProject">Project</label><select id="mentorProject"><option value="">General guidance</option>${apps.map(a=>`<option value="${E(a.id)}">${E(a.solutionTitle||a.t)}</option>`).join('')}</select>`:''}<label for="mentorDate">Preferred date</label><input id="mentorDate" type="date" min="${today()}"><label for="mentorTime">Preferred time (GMT)</label><select id="mentorTime"><option value="">Choose a time</option><option value="09:00">09:00</option><option value="10:00">10:00</option><option value="11:00">11:00</option><option value="13:00">13:00</option><option value="14:00">14:00</option><option value="15:00">15:00</option><option value="16:00">16:00</option></select><label for="mentorMode">Meeting format</label><select id="mentorMode"><option value="online">Online</option><option value="in-person">In person</option></select><label for="mentorFocus">What would you like help with?</label><textarea id="mentorFocus" rows="3" maxlength="500"></textarea><div class="row mt"><button class="btn o" data-close>Cancel</button><button class="btn" id="mentorRequest">Send request</button></div>`;
    const m=modal(modalHtml);
    m.querySelector('#mentorRequest').onclick=async()=>{
      const date=m.querySelector('#mentorDate').value,time=m.querySelector('#mentorTime').value,focus=m.querySelector('#mentorFocus').value.trim(),mode=m.querySelector('#mentorMode').value,app=apps.find(a=>String(a.id)==m.querySelector('#mentorProject')?.value);
      if(!date||!time||!focus||focus.length<10){CIX.toast('Choose a preferred date and time and describe the guidance you need.');return}
      const preferredAt=Date.parse(`${date}T${time}:00+00:00`);
      if(!Number.isFinite(preferredAt)||preferredAt<Date.now()){CIX.toast('Choose a future session time.');return}
      const ok=await requestWithFeedback('mentor',{mentorId:String(mentor.uid||mentor.id),mentorListingId:String(mentor.id),name:String(mentor.name||'CIX mentor'),focus,applicationId:app&&String(app.id)||'',challengeId:app&&String(app.ch)||'',challenge:app&&String(app.t)||'',preferredAt,preferredTime:time,timeZone:'Africa/Freetown',meetingMode:mode},'Mentor session request submitted.');
      if(ok)m.remove();
    };
  };

  A.addBookingToCalendar=value=>{
    const r=[...(S.myRequests||[]),...(S.mentorRequests||[])].find(x=>String(x.id)==String(value));
    if(!r||!r.scheduledAt){CIX.toast('This session has no confirmed time yet.');return}
    const start=new Date(Number(r.scheduledAt)),end=new Date(start.getTime()+60*60*1000),stamp=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
    const description=escIcs([r.d&&r.d.focus,r.meetingLink].filter(Boolean).join('\n'));
    const body=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//CIX//Mentor Session//EN','BEGIN:VEVENT','UID:'+escIcs(r.id+'@cix'),'DTSTAMP:'+stamp(new Date()),'DTSTART:'+stamp(start),'DTEND:'+stamp(end),'SUMMARY:'+escIcs('CIX mentor session: '+(r.d&&r.d.name||'Mentor')),'DESCRIPTION:'+description,'END:VEVENT','END:VCALENDAR'].join('\r\n');
    const url=URL.createObjectURL(new Blob([body],{type:'text/calendar;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='cix-mentor-session.ics';a.click();URL.revokeObjectURL(url);
  };

  const baseImpact=V.impact;
  V.impact=()=>{
    const html=baseImpact();
    const apps=(S.apps||[]).filter(a=>(S.role=='Organization'||a.uid==S.user.uid)&&a.st=='Accepted');
    const cards=apps.map(a=>{
      const updates=(S.impactUpdates||[]).filter(u=>String(u.applicationId)==String(a.id)).sort((x,y)=>(x.at||0)-(y.at||0)),snapshot=updates.slice(-30),ids=snapshot.map(u=>String(u.id)).sort();
      const requests=(S.myRequests||[]).filter(r=>r.type=='impact_verification'&&String(r.d&&r.d.applicationId)==String(a.id)&&JSON.stringify((r.d.updateIds||[]).map(String).sort())==JSON.stringify(ids)).sort((x,y)=>(y.at||0)-(x.at||0)),latest=requests[0];
      return `<article class="card"><div class="row"><div><h3>${E(a.solutionTitle||a.t||'Project')}</h3><p class="sub">${snapshot.length} evidence update${snapshot.length==1?'':'s'} in this review snapshot${updates.length>snapshot.length?` · latest ${snapshot.length} of ${updates.length}`:''}</p></div>${latest?pill(latest.status=='approved'?'Impact reviewed':statusText(latest),statusColor(latest)):pill('Not submitted')}</div>${snapshot.length?`<div class="evidence-list">${snapshot.slice(-4).map(u=>{const evidenceUrl=CIX.httpsUrl(u.evidenceUrl||'');return `<div class="evidence-item"><b>${E(u.title||u.kind||'Project evidence')}</b><p class="sub">${E(u.note||u.value||'Evidence update')}</p>${evidenceUrl?`<a href="${E(evidenceUrl)}" target="_blank" rel="noopener noreferrer">Review evidence ↗</a>`:''}</div>`}).join('')}</div>`:'<p class="sub">Add milestones or outcome measurements before requesting verification.</p>'}${snapshot.length?`<button class="btn s mt" data-a="requestImpactReview" data-v="${E(a.id)}" ${latest&&latest.status!='rejected'?'disabled':''}>${latest&&latest.status=='approved'?'Evidence verified':latest&&latest.status!='rejected'?'Review requested':'Request impact review'}</button>`:''}</article>`;
    }).join('');
    const panel=`<section class="card mt"><div class="row"><div><h3>Independent impact review</h3><p class="sub">Submit accepted-project evidence for a CIX administrator to review. A decision is attached to the exact evidence snapshot.</p></div><span class="feature-status">Evidence-led</span></div>${cards?`<div class="feature-grid mt">${cards}</div>`:'<p class="sub mt">Accepted projects with recorded evidence will appear here.</p>'}</section>`;
    return html.replace(/<\/div>$/,panel+'</div>');
  };

  A.requestImpactReview=async value=>{
    const a=(S.apps||[]).find(x=>String(x.id)==String(value)),owner=S.role=='Organization';
    if(!a||a.st!='Accepted'||!(owner?a.cow==S.user.uid:a.uid==S.user.uid)){CIX.toast('Only the project applicant or campaign owner can request this review.');return}
    const updates=(S.impactUpdates||[]).filter(u=>String(u.applicationId)==String(a.id)).sort((x,y)=>(x.at||0)-(y.at||0)),updateIds=updates.slice(-30).map(u=>String(u.id));
    if(!updateIds.length){CIX.toast('Add outcome evidence before requesting an impact review.');return}
    const existing=(S.myRequests||[]).find(r=>r.type=='impact_verification'&&String(r.d&&r.d.applicationId)==String(a.id)&&JSON.stringify((r.d.updateIds||[]).map(String).sort())==JSON.stringify(updateIds.slice().sort())&&r.status!='rejected');
    if(existing){CIX.toast(existing.status=='approved'?'This evidence snapshot is already verified.':'This evidence snapshot is already awaiting review.');return}
    await requestWithFeedback('impact_verification',{applicationId:String(a.id),challengeId:String(a.ch),project:String(a.solutionTitle||a.t||'Project').slice(0,120),updateIds},'Impact evidence submitted for review.');
  };

  V.funding=()=>{
    const accepted=(S.apps||[]).filter(a=>a.uid==S.user.uid&&a.st=='Accepted'),needs=accepted.flatMap(a=>[a.skills,a.t,a.solutionTitle,a.outcome]);
    const matches=sortedMatches(S.fund||[],needs.length?needs:S.skills,f=>[f.name,f.description,f.sector,f.skills,f.eligibility].filter(Boolean).join(' '));
    const requests=(S.myRequests||[]).filter(r=>r.type=='funding'||r.type=='funding_listing').sort((a,b)=>(b.at||0)-(a.at||0));
    const opportunities=matches.map(({item:f,match},i)=>`<article class="card"><div class="feature-row"><div class="feature-row-main"><h3>${E(f.name||'Funding opportunity')}</h3><small>${E(f.sector||'Published opportunity')}</small></div>${match.score?pill(match.score+' matched terms','t'):''}</div><p class="mt">${E(f.description||'')}</p><p class="sub">${E(match.matched.length?'Relevant terms: '+match.matched.join(', '):'Review the full eligibility requirements before applying.')}</p>${f.amount?`<span class="feature-status">${E(f.amount)}</span>`:''}${f.deadline?`<p class="sub mt">Deadline: ${E(new Date(f.deadline).toLocaleDateString())}</p>`:''}<button class="btn s mt" data-a="fapply" data-v="${E(f.id||i)}">${S.role=='Student'&&S.verificationStatus!='verified'?'Verify to apply':'Start application'}</button></article>`).join('');
    const submissions=requests.map(r=>`<article class="evidence-item"><div class="row"><div><b>${E(r.d&&r.d.name||'Funding application')}</b><small class="sub">${E(r.type=='funding_listing'?'Opportunity submitted for review':r.d&&r.d.project||'Funding application')}</small></div>${pill(statusText(r),statusColor(r))}</div><p class="sub">${E(r.d&&r.d.text||r.d&&r.d.description||'Awaiting an update from CIX.')}</p></article>`).join('');
    return `<div class="pg"><section class="feature-hero"><h3>Funding, matched to your work</h3><p>Explore published support, apply against an accepted project, and follow each application or organization-submitted opportunity from one place.</p><div class="feature-kpis"><div class="feature-kpi"><b>${(S.fund||[]).length}</b><small>published opportunities</small></div><div class="feature-kpi"><b>${requests.filter(r=>r.type=='funding').length}</b><small>your applications</small></div><div class="feature-kpi"><b>${requests.filter(r=>r.type=='funding_listing').length}</b><small>your submissions</small></div></div></section><div class="row"><div><h2>Funding Opportunities</h2><p class="sub">Matching is a suggestion, not a guarantee of eligibility or funding.</p></div>${S.role=='Organization'?'<button class="btn" data-a="fundingSubmit">+ Submit opportunity</button>':''}</div>${opportunities?`<div class="feature-grid mt">${opportunities}</div>`:'<div class="card mt">No funding opportunities have been published yet.</div>'}<section class="card mt"><h3>My funding activity</h3><p class="sub">Application and review statuses stay in sync after you return.</p>${submissions?`<div class="evidence-list">${submissions}</div>`:'<div class="dash-empty mt">You have not submitted a funding application yet.</div>'}</section></div>`;
  };

  const basePortfolio=V.portfolio;
  const projectId=(p,index)=>{
    if(p.id)return String(p.id);
    const text=String(p.title||'')+'|'+String(p.description||'');
    let hash=2166136261;
    for(let i=0;i<text.length;i++)hash=Math.imul(hash^text.charCodeAt(i),16777619);
    return 'legacy-'+index+'-'+(hash>>>0).toString(36);
  };
  const projectVerification=(p,index)=>{
    const id=projectId(p,index),title=String(p.title||''),description=String(p.description||''),url=String(p.url||'');
    return (S.myRequests||[]).filter(r=>r.type=='portfolio_verification'&&r.d&&String(r.d.projectId)==id&&r.d.title==title&&r.d.description==description&&String(r.d.url||'')==url).sort((a,b)=>(b.at||0)-(a.at||0))[0];
  };
  V.portfolio=()=>{
    const html=basePortfolio();
    if(S.role!='Student')return html;
    const projects=Array.isArray(S.portfolio)?S.portfolio:[];
    const rows=projects.map((p,i)=>{
      const r=projectVerification(p,i);
      return `<article class="evidence-item"><div class="row"><div><b>${E(p.title||'Project')}</b><small class="sub">${E((p.description||'').slice(0,150))}</small></div>${r?pill(r.status=='approved'?'Verified by CIX':statusText(r),statusColor(r)):pill('Not reviewed')}</div>${r&&r.status=='approved'?'<p class="sub">This badge applies to the project details currently on your profile.</p>':`<button class="btn o s mt" data-a="verifyPortfolioProject" data-v="${i}" ${r&&r.status!='rejected'?'disabled':''}>${r&&r.status!='rejected'?'Verification requested':'Request project verification'}</button>`}</article>`;
    }).join('');
    const panel=`<section class="card mt"><div class="row"><div><h3>Verified project credentials</h3><p class="sub">CIX administrators review a snapshot of your project details before awarding a badge.</p></div><span class="feature-status">${projects.filter((p,i)=>projectVerification(p,i)&&projectVerification(p,i).status=='approved').length} verified</span></div>${rows?`<div class="evidence-list">${rows}</div>`:'<div class="dash-empty mt">Add a project above to request verification.</div>'}</section>`;
    return html.replace(/<\/div>$/,panel+'</div>');
  };
  A.verifyPortfolioProject=async value=>{
    const index=Number(value),project=(S.portfolio||[])[index];
    if(S.role!='Student'||!project){CIX.toast('Add a portfolio project before requesting verification.');return}
    const existing=projectVerification(project,index);
    if(existing&&existing.status!='rejected'){CIX.toast(existing.status=='approved'?'This project snapshot is already verified.':'This project is already awaiting review.');return}
    const title=String(project.title||''),description=String(project.description||''),rawUrl=String(project.url||''),url=rawUrl?CIX.httpsUrl(rawUrl):'',id=projectId(project,index);
    if(title.length<2||title.length>120||description.length<10||description.length>2000||id.length>160){CIX.toast('Project title, description, or identifier is outside the verification limits. Update the project and try again.');return}
    if(rawUrl&&(!url||url!==rawUrl||rawUrl.length>500)){CIX.toast('Update the project link to a valid HTTPS URL before requesting verification.');return}
    await requestWithFeedback('portfolio_verification',{projectId:id,title,description,url},'Project verification request sent to CIX.');
  };

  V.verify=()=>{
    const queue=S.review||[],assigned=queue.filter(c=>c.assignedReviewerUid==S.user.uid),cards=queue.map(c=>{
      const state=c.st||'Awaiting review',assignedTo=c.assignedReviewerName||'Unassigned';
      return `<article class="card review-card"><div class="row"><div><h3>${E(c.t||'Challenge submission')}</h3><p class="sub">${E(c.o||'Organization')} · ${E(c.l||'Location not specified')}</p></div>${pill(state,'a')}</div><p>${E(c.p||'')}</p><div class="feature-row mt"><div class="feature-row-main"><small class="sub">Review owner: ${E(assignedTo)}</small>${c.assignedAt?`<small class="sub">Assigned ${E(new Date(Number(c.assignedAt)).toLocaleDateString())}</small>`:''}${c.reviewDueAt?`<small class="sub">Review due ${E(new Date(Number(c.reviewDueAt)).toLocaleDateString())}</small>`:'<small class="sub">No reviewer assigned</small>'}</div><button class="btn o s" data-a="assignReview" data-v="${E(c.id)}" ${c.assignedReviewerUid==S.user.uid?'disabled':''}>${c.assignedReviewerUid==S.user.uid?'Assigned to you':'Assign to me'}</button></div>${(c.reviewAssignmentHistory||[]).slice(-3).reverse().map(x=>`<p class="sub mt">Assigned to ${E(x.name||'CIX reviewer')} · ${E(new Date(Number(x.at)).toLocaleDateString())}</p>`).join('')}${(c.reviewHistory||[]).slice(-3).reverse().map(x=>`<p class="sub mt">${E(x.decision||'reviewed')} by ${E(x.name||'CIX reviewer')} · ${E(new Date(Number(x.at)).toLocaleDateString())}${x.note?` — ${E(x.note)}`:''}</p>`).join('')}${(c.h||[]).map(x=>`<p class="sub mt">Review note: ${E(x)}</p>`).join('')}<div class="row mt"><button class="btn g s" data-a="appr" data-v="${E(c.id)}">Approve & publish</button><button class="btn o s" data-a="chg" data-v="${E(c.id)}">Request changes</button><button class="btn r s" data-a="rej" data-v="${E(c.id)}">Reject</button></div></article>`;
    }).join('');
    return `<div class="pg"><section class="feature-hero"><h3>Challenge review workflow</h3><p>Assign submissions to a reviewer, record decisions, and keep owners informed as challenges move through review.</p><div class="feature-kpis"><div class="feature-kpi"><b>${queue.length}</b><small>in review</small></div><div class="feature-kpi"><b>${assigned.length}</b><small>assigned to you</small></div><div class="feature-kpi"><b>${queue.filter(c=>c.status=='changes').length}</b><small>returned for changes</small></div></div></section><h2>Verification Centre</h2><p class="sub">Approval publishes the challenge; requesting changes returns it to its owner.</p>${cards?`<div class="feature-grid mt">${cards}</div>`:'<div class="card mt">No submissions are waiting for review.</div>'}</div>`;
  };
  const challengeReviewHistory=()=>{
    const records=(S.ownedChallenges||[]).filter(c=>(c.reviewHistory||[]).length).map(c=>`<article class="evidence-item"><div class="row"><b>${E(c.t||'Challenge')}</b>${pill(c.status=='published'?'Published':c.status=='rejected'?'Rejected':c.status=='changes'?'Changes requested':'In review',c.status=='published'?'t':'a')}</div>${(c.reviewHistory||[]).slice(-3).reverse().map(x=>`<p class="sub mt"><b>${E(x.decision||'reviewed')}</b>${x.name?' by '+E(x.name):''} · ${E(new Date(Number(x.at)).toLocaleString())}${x.note?`<br>${E(x.note)}`:''}</p>`).join('')}</article>`).join('');
    return records?`<section class="card mt"><h3>Challenge review history</h3><p class="sub">Timestamped decisions and reviewer notes for your submissions.</p><div class="evidence-list">${records}</div></section>`:'';
  };
  const withChallengeReviewHistory=rendered=>{const panel=challengeReviewHistory();return panel?rendered.replace(/<\/div>$/,panel+'</div>'):rendered};
  const baseChallengeList=V.challenges,baseCampaignList=V.campaigns;
  V.challenges=()=>withChallengeReviewHistory(baseChallengeList());
  V.campaigns=()=>withChallengeReviewHistory(baseCampaignList());
  A.assignReview=async value=>{
    const challenge=(S.review||[]).find(c=>String(c.id)==String(value));
    if(S.role!='National admin'||!challenge){CIX.toast('Only National administrators can assign review work.');return}
    const now=Date.now(),name=String(S.user.n||'National admin').slice(0,120);
    try{await FB.updateChallenge(challenge.id,{assignedReviewerUid:S.user.uid,assignedReviewerName:name,assignedAt:now,reviewDueAt:now+72*60*60*1000,reviewAssignmentHistory:[...(challenge.reviewAssignmentHistory||[]).slice(-19),{name,at:now}]});CIX.toast('Challenge assigned to you for review.')}
    catch(e){CIX.toast('Review assignment failed ('+(e.code||e.message||'unknown')+').')}
  };
  const recordChallengeDecision=async(challenge,status,decision,note='')=>{
    const now=Date.now(),reviewerName=String(S.user.n||'National admin').slice(0,120),reviewNote=String(note).slice(0,500),record={...challenge,status,reviewedByName:reviewerName,reviewedAt:now,reviewDecision:decision,reviewHistory:[...(challenge.reviewHistory||[]).slice(-19),{name:reviewerName,decision,note:reviewNote,at:now}],h:reviewNote?[...(challenge.h||[]),decision=='rejected'?'Rejected: '+reviewNote:reviewNote]:challenge.h||[]};
    delete record.st;
    await FB.putCh(record);
  };
  A.appr=async value=>{
    const challenge=(S.review||[]).find(c=>String(c.id)==String(value));
    if(S.role!='National admin'||!challenge){CIX.toast('Only National administrators can approve challenges.');return}
    try{await recordChallengeDecision(challenge,'published','approved');CIX.toast('Challenge approved and published.')}
    catch(e){CIX.toast('Approval failed ('+(e.code||e.message||'unknown')+').')}
  };
  A.chg=value=>{
    const challenge=(S.review||[]).find(c=>String(c.id)==String(value));
    if(S.role!='National admin'||!challenge){CIX.toast('Only National administrators can request changes.');return}
    const m=modal('<h3>Request challenge changes</h3><label for="reviewNote">Explain what the owner should change</label><textarea id="reviewNote" rows="4" maxlength="500"></textarea><div class="row mt"><button class="btn o" data-close>Cancel</button><button class="btn" id="saveReviewNote">Send feedback</button></div>');
    m.querySelector('#saveReviewNote').onclick=async()=>{const note=m.querySelector('#reviewNote').value.trim();if(note.length<10){CIX.toast('Add a clear review note of at least 10 characters.');return}try{await recordChallengeDecision(challenge,'changes','changes_requested',note);m.remove();CIX.toast('Changes requested and review note recorded.')}catch(e){CIX.toast('Review update failed ('+(e.code||e.message||'unknown')+').')}};
  };
  A.rej=value=>{
    const challenge=(S.review||[]).find(c=>String(c.id)==String(value));
    if(S.role!='National admin'||!challenge){CIX.toast('Only National administrators can reject challenges.');return}
    const m=modal('<h3>Reject challenge</h3><label for="reviewNote">Reason (the owner will see this)</label><textarea id="reviewNote" rows="4" maxlength="500"></textarea><div class="row mt"><button class="btn o" data-close>Cancel</button><button class="btn r" id="saveReviewNote">Reject challenge</button></div>');
    m.querySelector('#saveReviewNote').onclick=async()=>{const note=m.querySelector('#reviewNote').value.trim();if(note.length<10){CIX.toast('Add a clear rejection reason of at least 10 characters.');return}try{await recordChallengeDecision(challenge,'rejected','rejected',note);m.remove();CIX.toast('Challenge rejected. Reason recorded.')}catch(e){CIX.toast('Rejection failed ('+(e.code||e.message||'unknown')+').')}};
  };

  A.reviewRequest=async value=>{
    const request=(S.reqs||[])[Number(value)];
    if(S.role!='National admin'){CIX.toast('Only National administrators can review requests.');return}
    if(!request||request.status=='approved'||request.status=='rejected')return;
    const details=request.d||{},isMentor=request.type=='mentor',isImpact=request.type=='impact_verification',isVerification=request.type=='account_verification';
    const requesterProfile=isVerification?(S.users||[]).find(user=>user[4]==request.uid):null,verificationSubject=requesterProfile&&requesterProfile[1]=='Organization'?'Organization':'Student';
    const preferred=details.preferredAt?cixDateTime(details.preferredAt):'';
    const evidence=(isImpact?S.impactUpdates||[]:[]).filter(u=>(details.updateIds||[]).includes(String(u.id)));
    const evidenceHtml=isImpact?`<section class="evidence-list"><h4>Stored project evidence</h4>${evidence.map(u=>{const url=CIX.httpsUrl(u.evidenceUrl||'');return `<article class="evidence-item"><b>${E(u.title||u.kind||'Project update')}</b>${u.value?`<p><b>Measured value:</b> ${E(u.value)} ${E(u.unit||'')}</p>`:''}${u.note?`<p>${E(u.note)}</p>`:''}${u.feedback?`<p><b>Community feedback:</b> ${E(u.feedback)}</p>`:''}${url?`<a href="${E(url)}" target="_blank" rel="noopener noreferrer">Open evidence ↗</a>`:''}</article>`}).join('')||'<p class="sub">Stored impact evidence has not loaded yet.</p>'}</section>`:'';
    const verificationProof=isVerification?CIX.httpsUrl(details.documentUrl||''):'';
    const verificationFields=isVerification?[
      ['Institution or legal name',details.institution||details.legalName],
      ['Course or sector',details.course||details.sector],
      ['Year or level',details.year],
      ['Student or registration number',details.studentNumber||details.registration],
      ['Official website',details.website],
      ['Applicant explanation',details.note]
    ].filter(([,value])=>value):[];
    const verificationHtml=isVerification?`<section class="evidence-list"><h4>Verification details</h4>${verificationFields.map(([label,value])=>`<article class="evidence-item"><b>${E(label)}</b><p>${E(value)}</p></article>`).join('')||'<p class="sub">No details were supplied.</p>'}${verificationProof?`<a href="${E(verificationProof)}" target="_blank" rel="noopener noreferrer">Open submitted proof ↗</a>`:'<p class="sub">No proof link was supplied.</p>'}</section><label for="verificationReviewNote">Reviewer note${request.type=='account_verification'?' (required to reject)':''}</label><textarea id="verificationReviewNote" rows="3" maxlength="500" placeholder="Record the decision or what the student should correct"></textarea>`:'';
    const body=`<h3>Review ${E(request.type||'request').replace(/_/g,' ')}</h3><p><b>From:</b> ${E(request.n||'CIX member')}</p>${isMentor?`<p class="sub">Requested time: ${details.preferredAt?E(ftime(details.preferredAt)):'No preference recorded'} · ${E(details.meetingMode||'format not specified')}</p><p>${E(details.focus||'No session focus supplied.')}</p><label for="confirmedSlot">Confirm session time (Sierra Leone GMT)</label><input id="confirmedSlot" type="datetime-local" min="${today()}T00:00" value="${E(preferred)}"><label for="confirmedMode">Meeting format</label><select id="confirmedMode"><option value="online" ${details.meetingMode=='online'?'selected':''}>Online</option><option value="in-person" ${details.meetingMode=='in-person'?'selected':''}>In person</option></select><label for="confirmedLink">Meeting link (required for online, HTTPS)</label><input id="confirmedLink" placeholder="https://example.com/meeting">`:''}${isVerification?verificationHtml:evidenceHtml+`<pre style="white-space:pre-wrap;overflow-wrap:anywhere">${E(JSON.stringify(details,null,2))}</pre>`}<div class="row mt"><button class="btn o" id="requestReject">Reject</button><button class="btn" id="requestApprove">${isMentor?'Confirm booking':request.type=='funding_listing'?'Approve & publish':isVerification?'Approve & verify student':'Approve request'}</button></div>`;
    const m=modal(body),reject=m.querySelector('#requestReject'),approve=m.querySelector('#requestApprove');
    reject.onclick=async()=>{reject.disabled=true;try{if(isVerification){const note=$v('verificationReviewNote').trim();if(note.length<10){reject.disabled=false;CIX.toast('Add a clear reason of at least 10 characters before rejecting.');return}await FB.reviewAccountVerification(request,'rejected',note)}else await FB.resolveRequest(request.id,'rejected');m.remove();CIX.toast('Request rejected.')}catch(e){reject.disabled=false;CIX.toast('Request update failed ('+(e.code||e.message||'unknown')+').')}};
    approve.onclick=async()=>{
      approve.disabled=true;
      try{
        if(isVerification)await FB.reviewAccountVerification(request,'verified',$v('verificationReviewNote').trim()||'Verified by CIX administrator.');
        else if(request.type=='funding_listing')await FB.publishFundingRequest(request.id,{...details,owner:request.uid,submittedBy:request.n||''});
        else if(isMentor){
          const value=m.querySelector('#confirmedSlot').value,mode=m.querySelector('#confirmedMode').value,rawLink=m.querySelector('#confirmedLink').value.trim(),meetingLink=rawLink?(/^[a-z][a-z0-9+.-]*:/i.test(rawLink)?rawLink:'https://'+rawLink):'';
          if(!value){approve.disabled=false;CIX.toast('Choose a confirmed appointment date and time.');return}
          const scheduledAt=Date.parse(value+':00+00:00');
          if(!Number.isFinite(scheduledAt)||scheduledAt<Date.now()){approve.disabled=false;CIX.toast('Choose a future appointment time.');return}
          if(mode=='online'&&!meetingLink.toLowerCase().startsWith('https://')){approve.disabled=false;CIX.toast('Online sessions need a valid HTTPS meeting link.');return}
          if(meetingLink&&!meetingLink.toLowerCase().startsWith('https://')){approve.disabled=false;CIX.toast('Meeting links must use HTTPS.');return}
          await FB.resolveRequest(request.id,'approved',{scheduledAt,meetingMode:mode,meetingLink,meetingTimeZone:'Africa/Freetown'});
        }else await FB.resolveRequest(request.id,'approved');
        m.remove();CIX.toast(isMentor?'Mentor session confirmed.':request.type=='funding_listing'?'Funding opportunity approved and published.':isVerification?verificationSubject+' account verified.':'Request approved.');
      }catch(e){approve.disabled=false;CIX.toast('Request approval failed ('+(e.code||e.message||'unknown')+').')}
    };
  };

  V.admin=()=>{
    if(S.role!='National admin')return `<div class="pg"><section class="card"><h2>Administrator access required</h2><p class="sub">This workspace is available to authorized National administrators.</p></section></div>`;
    const users=S.users||[],requests=S.reqs||[],challengeQueue=S.review||[],audit=S.audit||[];
    const openRequests=requests.map((request,index)=>({request,index})).filter(({request})=>!['approved','rejected'].includes(request.status||''));
    const verificationQueue=openRequests.filter(({request})=>request.type=='account_verification');
    const otherRequests=openRequests.filter(({request})=>request.type!='account_verification');
    const pendingChallenges=challengeQueue.filter(challenge=>!['published','rejected'].includes(challenge.status||''));
    const studentUsers=users.filter(user=>user[1]=='Student');
    const verifiedStudents=studentUsers.filter(user=>user[7]=='verified').length;
    const verificationCards=verificationQueue.map(({request,index})=>{
      const details=request.d||{},profile=users.find(user=>user[4]==request.uid),proof=CIX.httpsUrl(details.documentUrl||''),name=request.n||profile&&profile[0]||'CIX member';
      return `<article class="admin-hq-review"><div class="admin-hq-review-top"><div><span class="admin-hq-eyebrow">${E(profile&&profile[1]=='Organization'?'Organization verification':'Student verification')}</span><h4>${E(name)}</h4></div>${pill('Awaiting review','a')}</div><p>${E(details.institution||details.legalName||'Institution not supplied')}${details.course?' · '+E(details.course):''}${details.year?' · '+E(details.year):''}</p><div class="row"><button class="btn s" data-a="reviewRequest" data-v="${index}">Review & decide</button>${proof?`<a class="btn o s" href="${E(proof)}" target="_blank" rel="noopener noreferrer">Open proof</a>`:''}</div></article>`;
    }).join('');
    const challengeCards=pendingChallenges.map(challenge=>`<article class="admin-hq-review"><div class="admin-hq-review-top"><div><span class="admin-hq-eyebrow">Challenge submission</span><h4>${E(challenge.t||'Untitled challenge')}</h4></div>${pill(challenge.st||'Awaiting review','a')}</div><p>${E(challenge.o||'Owner not listed')} · ${E(challenge.l||'Location not listed')}</p><p class="sub">${E(challenge.p||'No description supplied.')}</p><div class="row"><button class="btn s g" data-a="appr" data-v="${E(challenge.id)}">Approve</button><button class="btn s o" data-a="chg" data-v="${E(challenge.id)}">Request changes</button><button class="btn s r" data-a="rej" data-v="${E(challenge.id)}">Reject</button></div></article>`).join('');
    const requestRows=otherRequests.map(({request,index})=>`<tr><td>${E(String(request.type||'request').replace(/_/g,' '))}</td><td>${E(request.n||'CIX member')}</td><td>${E(JSON.stringify(request.d||{})).slice(0,180)}</td><td>${pill(request.status||'Pending','a')}</td><td><button class="btn s" data-a="reviewRequest" data-v="${index}">Review</button></td></tr>`).join('');
    const userRows=users.map((user,index)=>`<tr><td>${E(user[0]||'CIX member')}</td><td>${E(user[1]||'')} ${user[5]?`<br><span class="sub">${E(user[5])}${user[6]?' · '+E(user[6]):''}</span>`:''}</td><td>${E(user[2]||'')}</td><td>${user[1]=='Student'?pill(user[7]||'unverified',user[7]=='verified'?'t':'a'):''}</td><td><button class="btn s ${user[3]?'':'o'}" data-a="susp" data-v="${index}">${user[3]?'Reinstate':'Suspend'}</button></td></tr>`).join('');
    const auditRows=audit.slice(0,12).map(entry=>`<tr><td>${E(entry[0]||'')}</td><td>${E(entry[1]||'')}</td><td>${E(entry[2]||'')}</td></tr>`).join('');
    return `<main class="pg admin-hq">
      <header class="admin-hq-hero"><div class="admin-hq-orb" aria-hidden="true"><span></span></div><div class="admin-hq-hero-copy"><span class="admin-hq-kicker">CIX · NATIONAL ADMINISTRATION</span><h2>Admin command centre</h2><p>Verify student accounts, review opportunities and manage platform access from one place.</p><div class="row mt"><button class="btn" data-a="go2" data-v="verify">Challenge review centre</button><button class="btn o" data-a="go2" data-v="analytics">Platform analytics</button></div></div></header>
      <section class="admin-hq-stats" aria-label="Administration overview"><article><span>Pending verifications</span><b>${verificationQueue.length}</b><small>Student and organization accounts</small></article><article><span>Challenge reviews</span><b>${pendingChallenges.length}</b><small>Submissions awaiting a decision</small></article><article><span>Other open requests</span><b>${otherRequests.length}</b><small>Partner, team and service requests</small></article><article><span>Verified students</span><b>${verifiedStudents}</b><small>Of ${studentUsers.length} student accounts</small></article></section>
      <section class="admin-hq-section"><div class="admin-hq-heading"><div><span class="admin-hq-eyebrow">Priority queue</span><h3>Identity verification</h3></div><span class="admin-hq-count">${verificationQueue.length} awaiting review</span></div>${verificationCards?`<div class="admin-hq-grid">${verificationCards}</div>`:'<div class="admin-hq-empty">No student or organization verification requests are waiting.</div>'}</section>
      <section class="admin-hq-section"><div class="admin-hq-heading"><div><span class="admin-hq-eyebrow">Opportunity governance</span><h3>Challenge review</h3></div><button class="btn o s" data-a="go2" data-v="verify">Open review centre</button></div>${challengeCards?`<div class="admin-hq-grid">${challengeCards}</div>`:'<div class="admin-hq-empty">No challenges are waiting for review.</div>'}</section>
      <section class="admin-hq-section"><div class="admin-hq-heading"><div><span class="admin-hq-eyebrow">Operations inbox</span><h3>Partner and service requests</h3></div></div><div class="scroll"><table><thead><tr><th>Request</th><th>From</th><th>Details</th><th>Status</th><th></th></tr></thead><tbody>${requestRows||'<tr><td colspan="5">No open requests.</td></tr>'}</tbody></table></div></section>
      <section class="admin-hq-section"><div class="admin-hq-heading"><div><span class="admin-hq-eyebrow">Access management</span><h3>Users & organizations</h3></div><span class="admin-hq-count">${users.length} accounts</span></div><div class="scroll"><table><thead><tr><th>Name</th><th>Role / organization</th><th>Email</th><th>Student status</th><th>Account action</th></tr></thead><tbody>${userRows||'<tr><td colspan="5">No accounts to display.</td></tr>'}</tbody></table></div></section>
      <section class="admin-hq-section"><div class="admin-hq-heading"><div><span class="admin-hq-eyebrow">Accountability</span><h3>Recent audit activity</h3></div></div><div class="scroll"><table><thead><tr><th>Time</th><th>Administrator</th><th>Action</th></tr></thead><tbody>${auditRows||'<tr><td colspan="3">No actions recorded yet.</td></tr>'}</tbody></table></div></section>
    </main>`;
  };

  const pilotStorageKey=key=>`cix.pilot.${S.user?S.user.uid:'guest'}.${key}`;
  const pilotRead=(key,fallback)=>{try{const value=localStorage.getItem(pilotStorageKey(key));return value?JSON.parse(value):fallback}catch(e){return fallback}};
  const pilotWrite=(key,value)=>{try{localStorage.setItem(pilotStorageKey(key),JSON.stringify(value));return true}catch(e){CIX.toast('This browser could not save the pilot record.');return false}};
  const downloadText=(name,text,type='application/json')=>{const url=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),500)};
  const todayText=()=>new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});

  V.builder=()=>{
    const draft=pilotRead('project-builder',{}),problem=draft.problem||'',outcome=draft.outcome||'',audience=draft.audience||'',skills=draft.skills||'',timeline=draft.timeline||'',risk=draft.risk||'';
    const plan=draft.plan||null;
    const planHtml=plan?`<section class="card mt"><div class="row"><div><span class="feature-status">Guided project brief</span><h3 class="mt">${E(plan.title||'Untitled project')}</h3></div><button class="btn o s" data-a="downloadBuilder">Export brief</button></div><div class="advanced-grid mt">${(plan.sections||[]).map(section=>`<article class="advanced-card"><h3>${E(section.title)}</h3><p>${E(section.body)}</p></article>`).join('')}</div><p class="sub mt">This is a structured draft, not AI-verified advice. Review every field with your team and a domain mentor.</p></section>`:'';
    return `<div class="pg"><section class="feature-hero"><h3>Project Builder</h3><p>Turn a challenge into a clear project plan.</p></section><section class="card mt"><h3>Create a project brief</h3><div class="advanced-form-grid mt"><div><label for="builderTitle">Project title</label><input id="builderTitle" maxlength="120" value="${E(draft.title||'')}" placeholder="e.g. Clean water route mapper"></div><div><label for="builderAudience">Primary users or community</label><input id="builderAudience" maxlength="160" value="${E(audience)}" placeholder="Who will use or benefit?"></div><div class="advanced-wide"><label for="builderProblem">Challenge problem</label><textarea id="builderProblem" rows="4" maxlength="2000" placeholder="Describe the current problem and who is affected">${E(problem)}</textarea></div><div class="advanced-wide"><label for="builderOutcome">Desired outcome</label><textarea id="builderOutcome" rows="3" maxlength="1000" placeholder="What measurable change should the project create?">${E(outcome)}</textarea></div><div><label for="builderSkills">Skills needed</label><input id="builderSkills" maxlength="400" value="${E(skills)}" placeholder="Design, research, software"></div><div><label for="builderTimeline">Pilot timeline</label><select id="builderTimeline"><option value="">Choose a timeline</option>${['2-4 weeks','1-3 months','3-6 months','More than 6 months','Flexible'].map(x=>`<option ${timeline==x?'selected':''}>${x}</option>`).join('')}</select></div><div class="advanced-wide"><label for="builderRisk">Known risks or constraints</label><textarea id="builderRisk" rows="3" maxlength="1000" placeholder="Safety, privacy, connectivity, budget, or access risks">${E(risk)}</textarea></div></div><div class="row mt"><button class="btn o s" data-a="saveBuilderDraft">Save draft</button><button class="btn" data-a="generateBuilder">Generate guided brief</button></div></section>${planHtml}</div>`;
  };
  A.saveBuilderDraft=()=>{
    const draft={title:$v('builderTitle').trim(),audience:$v('builderAudience').trim(),problem:$v('builderProblem').trim(),outcome:$v('builderOutcome').trim(),skills:$v('builderSkills').trim(),timeline:$v('builderTimeline'),risk:$v('builderRisk').trim()};
    if(draft.title.length<2||draft.problem.length<20){CIX.toast('Add a title and a challenge description of at least 20 characters.');return}
    pilotWrite('project-builder',draft);CIX.toast('Project brief draft saved for this browser.');
  };
  A.generateBuilder=()=>{
    const title=$v('builderTitle').trim(),audience=$v('builderAudience').trim(),problem=$v('builderProblem').trim(),outcome=$v('builderOutcome').trim(),skills=$v('builderSkills').trim(),timeline=$v('builderTimeline'),risk=$v('builderRisk').trim();
    if(title.length<2||audience.length<2||problem.length<20||outcome.length<10||!timeline){CIX.toast('Complete the title, users, problem, outcome, and timeline.');return}
    const plan={title,sections:[{title:'Problem requirements',body:'Problem: '+problem+' Primary users: '+audience+'. Confirm these needs with at least one affected user before building.'},{title:'Team and skills',body:'Suggested skills: '+(skills||'Research, design, community engagement')+'. Assign roles for product lead, research, technical delivery, and community feedback.'},{title:'Delivery plan',body:'Timeline: '+timeline+'. Begin with a baseline and assumptions, then build a minimum testable prototype before a wider pilot.'},{title:'Success measures',body:'Target outcome: '+outcome+'. Record a baseline, target, unit of measurement, evidence source, and review date.'},{title:'Risks and safeguards',body:(risk||'No constraint has been listed.')+' Do not collect unnecessary personal data. Obtain consent and have a human review every major decision.'}]};
    const draft={title,audience,problem,outcome,skills,timeline,risk,plan};pilotWrite('project-builder',draft);CIX.render();
  };
  A.downloadBuilder=()=>{
    const plan=pilotRead('project-builder',{}).plan;if(!plan){CIX.toast('Generate a project brief first.');return}downloadText('cix-project-brief.json',JSON.stringify({generatedAt:new Date().toISOString(),...plan},null,2));
  };

  V.passport=()=>{
    const accepted=(S.apps||[]).filter(a=>a.uid==S.user.uid&&a.st=='Accepted'),verified=(S.myRequests||[]).filter(r=>r.type=='impact_verification'&&r.status=='approved');
    const cards=accepted.map(a=>{const evidence=(S.impactUpdates||[]).filter(u=>String(u.applicationId)==String(a.id)).length,review=verified.find(r=>String(r.d&&r.d.applicationId)==String(a.id));return `<article class="advanced-card"><span class="feature-status">${review?'Verified impact evidence':'Evidence in progress'}</span><h3>${E(a.solutionTitle||a.team||a.t||'CIX project')}</h3><p class="sub">${evidence} recorded evidence item${evidence==1?'':'s'} · ${E(a.t||'Challenge')}</p><button class="btn s mt" data-a="downloadPassport" data-v="${E(a.id)}">Download passport record</button></article>`}).join('');
    const projects=(S.portfolio||[]).map((p,i)=>{const id=p.id||'portfolio-'+i;const review=(S.myRequests||[]).find(r=>r.type=='portfolio_verification'&&r.d&&String(r.d.projectId)==String(id)&&r.status=='approved');return review?`<article class="advanced-card"><span class="feature-status">Verified project</span><h3>${E(p.title||'Portfolio project')}</h3><p class="sub">Administrator-reviewed submission · ${todayText()}</p></article>`:''}).join('');
    return `<div class="pg"><section class="feature-hero"><h3>Impact Passport</h3><p>See and export verified project evidence.</p></section><h2>My records</h2>${cards||projects?`<div class="advanced-grid mt">${cards}${projects}</div>`:'<div class="card mt"><h3>No records yet</h3><p class="sub">Accepted projects and reviewed evidence will appear here.</p></div>'}</div>`;
  };
  A.downloadPassport=v=>{
    const app=(S.apps||[]).find(a=>String(a.id)==String(v));if(!app){CIX.toast('This project is no longer available.');return}
    const evidence=(S.impactUpdates||[]).filter(u=>String(u.applicationId)==String(v)).sort((a,b)=>(a.at||0)-(b.at||0)).map(u=>({kind:u.kind,title:u.title,note:u.note,value:u.value,unit:u.unit,feedback:u.feedback,evidenceUrl:u.evidenceUrl,at:u.at}));
    downloadText('cix-impact-passport.json',JSON.stringify({holder:S.user.n,holderUid:S.user.uid,project:{id:app.id,title:app.solutionTitle||app.team||app.t,challenge:app.t,status:app.st,progress:app.progress||0,metric:app.metric,baseline:app.baseline,target:app.target,unit:app.unit},evidence,exportedAt:new Date().toISOString(),claim:'CIX does not independently certify real-world outcomes unless a request is marked verified by an authorized reviewer.'},null,2));
  };

  V.language=()=>{
    const language=pilotRead('language','English');
    return `<div class="pg"><section class="feature-hero"><h3>Languages</h3><p>Choose your preferred language.</p></section><section class="card mt"><h3>Language</h3><div class="language-grid mt">${[['English','English interface','Default'],['Krio','Krio phrases','Pilot'],['French','Coming soon','Planned']].map(([name,copy,state])=>`<button class="language-option ${language==name?'on':''}" data-a="setLanguage" data-v="${name}" ${state=='Planned'?'disabled':''}><b>${name}</b><p class="sub">${copy}</p><small>${state}</small></button>`).join('')}</div></section></div>`;
  };
  A.setLanguage=value=>{
    if(!['English','Krio'].includes(value)){CIX.toast('This language is planned for a later pilot.');return}
    pilotWrite('language',value);CIX.toast(value+' language preference saved.');CIX.render();
  };

  V.offline=()=>{
    const drafts=pilotRead('offline-drafts',[]),queue=pilotRead('offline-queue',[]);
    return `<div class="pg"><section class="feature-hero"><h3>Offline Drafts</h3><p>Save work on this device, then sync when connected.</p></section><section class="card mt"><h3>New draft</h3><div class="advanced-form-grid mt"><div><label for="offlineTitle">Draft title</label><input id="offlineTitle" maxlength="160" placeholder="Challenge or project name"></div><div><label for="offlineType">Record type</label><select id="offlineType"><option>Application</option><option>Project update</option><option>Community feedback</option></select></div><div class="advanced-wide"><label for="offlineBody">Draft details</label><textarea id="offlineBody" rows="6" maxlength="4000" placeholder="Write now; save locally if your connection is weak"></textarea></div></div><div class="row mt"><button class="btn" data-a="saveOfflineDraft">Save on this device</button></div></section><section class="card mt"><h3>Saved drafts</h3><div class="offline-draft-list mt">${drafts.length?drafts.map((draft,i)=>`<article class="offline-draft"><div><b>${E(draft.title||'Untitled draft')}</b><p class="sub">${E(draft.type)} · saved ${E(new Date(draft.savedAt).toLocaleString())}</p></div><div class="row"><button class="btn o s" data-a="queueOfflineDraft" data-v="${i}" ${navigator.onLine?'':'disabled'}>${navigator.onLine?'Queue for CIX':'Needs connection'}</button><button class="btn o s" data-a="removeOfflineDraft" data-v="${i}">Remove</button></div></article>`).join(''):'<div class="dash-empty">No offline drafts have been saved yet.</div>'}</div></section></div>`;
  };
  A.saveOfflineDraft=()=>{const title=$v('offlineTitle').trim(),body=$v('offlineBody').trim(),type=$v('offlineType');if(title.length<2||body.length<10){CIX.toast('Add a title and at least 10 characters of draft content.');return}const drafts=pilotRead('offline-drafts',[]);drafts.unshift({id:'draft-'+Date.now(),title,body,type,savedAt:Date.now()});pilotWrite('offline-drafts',drafts.slice(0,50));CIX.toast('Draft saved on this device.');CIX.render()};
  A.queueOfflineDraft=i=>{if(!navigator.onLine){CIX.toast('Reconnect before queueing a draft for CIX.');return}const drafts=pilotRead('offline-drafts',[]),draft=drafts[Number(i)];if(!draft)return;const queue=pilotRead('offline-queue',[]);if(queue.some(x=>String(x.id)==String(draft.id))){CIX.toast('This draft is already in the send queue.');return}queue.unshift({...draft,queuedAt:Date.now()});pilotWrite('offline-queue',queue);CIX.toast('Draft queued. Production sync must be authorized before data is sent.');CIX.render()};
  A.removeOfflineDraft=i=>{const drafts=pilotRead('offline-drafts',[]);drafts.splice(Number(i),1);pilotWrite('offline-drafts',drafts);CIX.toast('Offline draft removed.');CIX.render()};

  V.credentials=()=>{
    const accepted=(S.apps||[]).filter(a=>a.uid==S.user.uid&&a.st=='Accepted'),approvedProjects=(S.portfolio||[]).filter(p=>p.id&&(S.myRequests||[]).some(r=>r.type=='portfolio_verification'&&r.status=='approved'&&r.d&&r.d.projectId==p.id));
    const credentials=[...accepted.map(a=>({id:'impact-'+a.id,title:a.solutionTitle||a.team||a.t||'CIX project',issuer:'CIX · Program evidence',date:a.progressUpdatedAt||a.at,status:a.st,kind:'Accepted project'})),...approvedProjects.map(p=>({id:'project-'+p.id,title:p.title||'Verified project',issuer:'CIX · Administrator review',date:p.updatedAt||Date.now(),status:'Approved',kind:'Verified contribution'}))];
    return `<div class="pg"><section class="feature-hero"><h3>Credential Wallet</h3><p>View accepted projects and reviewed contributions.</p></section><h2>My credentials</h2>${credentials.length?`<div class="advanced-grid mt">${credentials.map((credential,i)=>`<article class="credential-sheet"><div class="credential-seal">${i+1}</div><p class="sub mt">${E(credential.kind)}</p><h2>${E(credential.title)}</h2><p>${E(credential.issuer)}</p><p class="sub">${S.user.n} · ${E(new Date(Number(credential.date)).toLocaleDateString())}</p><span class="feature-status">${E(credential.status)}</span><div class="mt"><button class="btn s" data-a="downloadCredential" data-v="${E(credential.id)}">Export</button></div></article>`).join('')}</div>`:'<div class="card mt"><h3>No credentials yet</h3><p class="sub">Accepted projects and approved reviews will appear here.</p></div>'}</div>`;
  };
  A.downloadCredential=v=>{
    const accepted=(S.apps||[]).find(a=>'impact-'+a.id==v),p=(S.portfolio||[]).find(p=>p.id&&'project-'+p.id==v);const credential=accepted?{id:v,type:'accepted-project',holder:S.user.n,project:accepted.solutionTitle||accepted.team||accepted.t,challenge:accepted.t,status:accepted.st}:{id:v,type:'reviewed-project',holder:S.user.n,project:p&&p.title,status:'approved'};downloadText('cix-credential.json',JSON.stringify({...credential,exportedAt:new Date().toISOString(),issuer:'CIX',verification:'See CIX records; this export is not a cryptographic credential.'},null,2));
  };

  V.programme=()=>{
    const cohorts=pilotRead('programme-cohorts',[]),apps=(S.apps||[]),open=(S.ownedChallenges||[]).filter(c=>c.status=='published');
    return `<div class="pg"><section class="feature-hero"><h3>Programme Studio</h3><p>Set up a university or organization cohort.</p></section><section class="card mt"><h3>Create a cohort</h3><div class="advanced-form-grid mt"><div><label for="cohortName">Cohort name</label><input id="cohortName" maxlength="120" placeholder="2026 Innovation Cohort"></div><div><label for="cohortInstitution">Institution or partner</label><input id="cohortInstitution" maxlength="120" value="${E(S.orgName||S.user.n||'')}"></div><div><label for="cohortDistrict">District or scope</label><input id="cohortDistrict" maxlength="120" placeholder="Freetown or national"></div><div><label for="cohortStart">Start date</label><input id="cohortStart" type="date"></div><div class="advanced-wide"><label for="cohortGoal">Programme goal</label><textarea id="cohortGoal" rows="3" maxlength="1000" placeholder="What should this cohort achieve?"></textarea></div></div><div class="row mt"><button class="btn" data-a="saveCohort">Save cohort plan</button></div></section><section class="card mt"><h3>Configured cohorts</h3>${cohorts.length?`<div class="advanced-grid mt">${cohorts.map(c=>`<article class="advanced-card"><span class="feature-status">${E(c.district||'Scope not set')}</span><h3>${E(c.name)}</h3><p>${E(c.institution)}</p><p class="sub">${E(c.start||'Start date not set')} · ${E(c.goal||'No goal recorded')}</p></article>`).join('')}</div>`:'<div class="dash-empty mt">No cohorts configured yet.</div>'}</section></div>`;
  };
  A.saveCohort=()=>{const cohort={name:$v('cohortName').trim(),institution:$v('cohortInstitution').trim(),district:$v('cohortDistrict').trim(),start:$v('cohortStart'),goal:$v('cohortGoal').trim(),createdAt:Date.now()};if(cohort.name.length<3||cohort.institution.length<2||cohort.goal.length<10||!cohort.start){CIX.toast('Complete the name, institution, start date, and programme goal.');return}const cohorts=pilotRead('programme-cohorts',[]);cohorts.unshift(cohort);pilotWrite('programme-cohorts',cohorts.slice(0,30));CIX.toast('Cohort plan saved locally.');CIX.render()};

  V.readiness=()=>{
    const apps=(S.apps||[]).filter(a=>a.uid==S.user.uid||S.role=='Organization'),items=apps.slice(0,12).map(app=>{
      const checks=[['Problem and solution',String(app.solutionTitle||app.team||app.t||'').length>=3&&String(app.s||'').length>=50,15],['Skills and team',String(app.skills||app.team||app.members||'').length>=3,10],['Expected impact',String(app.outcome||app.metric||'').length>=3&&String(app.baseline||'').length>=3&&String(app.target||'').length>=3,25],['Timeline',!!app.timeline,10],['Evidence plan',String(app.prototypeUrl||'').startsWith('https://')||String(app.metric||'').length>=3,15],['Delivery owner',String(app.cow||app.uid||'').length>0,10],['Progress tracking',!!app.progressUpdatedAt||Number(app.progress||0)>=0,15]];
      const score=checks.reduce((sum,x)=>sum+(x[1]?x[2]:0),0);
      return {app,score,checks};
    });
    return `<div class="pg"><section class="feature-hero"><h3>Pilot Readiness</h3><p>Check whether a project is ready for a partner or funder.</p></section><h2>Readiness</h2>${items.length?`<div class="advanced-grid mt">${items.map(({app,score,checks})=>`<article class="advanced-card"><div class="row"><div><h3>${E(app.solutionTitle||app.team||app.t||'Project')}</h3><p class="sub">${E(app.st||'Submitted')}</p></div><span class="feature-status">${score}/100</span></div><div class="advanced-meter mt"><i style="width:${score}%"></i></div><div class="mt">${checks.map(([label,passed])=>`<p class="sub">${passed?'✓':'○'} ${E(label)}</p>`).join('')}</div></article>`).join('')}</div>`:'<div class="card mt"><h3>No projects yet</h3><p class="sub">Submit or accept a project to see readiness.</p></div>'}</div>`;
  };

  V.community=()=>{
    const sessions=pilotRead('community-tests',[]),accepted=(S.apps||[]).filter(a=>a.st=='Accepted');
    return `<div class="pg"><section class="feature-hero"><h3>Community Testing</h3><p>Plan consent-based testing with community participants.</p></section><section class="card mt"><h3>Plan a test</h3><div class="advanced-form-grid mt"><div><label for="testProject">Project</label><select id="testProject"><option value="">Select a project</option>${accepted.map(a=>`<option value="${E(a.id)}">${E(a.solutionTitle||a.team||a.t||'Project')}</option>`).join('')}</select></div><div><label for="testDate">Test date</label><input id="testDate" type="date"></div><div><label for="testGroup">Participant group</label><input id="testGroup" maxlength="160" placeholder="Farmers, students, clinic visitors"></div><div><label for="testMethod">Method</label><select id="testMethod"><option>Interview</option><option>Usability session</option><option>Prototype demonstration</option><option>Community workshop</option></select></div><div class="advanced-wide"><label for="testQuestion">Question to test</label><textarea id="testQuestion" rows="3" maxlength="800" placeholder="What do we need to learn?"></textarea></div></div><label class="community-consent mt"><input type="checkbox" id="testConsent"><span>I confirm participants will receive a clear purpose, voluntary-participation choice, privacy explanation, and a consent process before testing. Exact personal identifiers will not be stored here.</span></label><div class="row mt"><button class="btn" data-a="saveCommunityTest">Save test plan</button></div></section><section class="card mt"><h3>Test plans</h3>${sessions.length?`<div class="advanced-grid mt">${sessions.map(session=>`<article class="advanced-card"><span class="feature-status">${E(session.method)}</span><h3>${E(session.projectTitle||'Community test')}</h3><p>${E(session.group||'Participant group not set')}</p><p class="sub">${E(session.date||'Date not set')} · ${E(session.question)}</p></article>`).join('')}</div>`:'<div class="dash-empty mt">No community test sessions planned yet.</div>'}</section></div>`;
  };
  A.saveCommunityTest=()=>{
    if(!document.querySelector('#testConsent')?.checked){CIX.toast('Confirm the consent and privacy process before saving.');return}
    const projectId=$v('testProject'),project=(S.apps||[]).find(a=>String(a.id)==String(projectId));if(!project){CIX.toast('Select an accepted project.');return}
    const session={projectId,projectTitle:project.solutionTitle||project.team||project.t||'Project',date:$v('testDate'),group:$v('testGroup').trim(),method:$v('testMethod'),question:$v('testQuestion').trim(),consentConfirmed:true,createdAt:Date.now()};
    if(!session.date||session.group.length<2||session.question.length<10){CIX.toast('Choose a date, participant group, and test question.');return}const sessions=pilotRead('community-tests',[]);sessions.unshift(session);pilotWrite('community-tests',sessions.slice(0,50));CIX.toast('Consent-based community test plan saved.');CIX.render();
  };
})();
