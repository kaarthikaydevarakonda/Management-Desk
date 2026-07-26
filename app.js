(function(){
  "use strict";

  var STORAGE_KEY = "managementDesk_v2";
  var today = new Date();
  var state = {
    tasks: [
      {id:id(),title:"Map this week's top priorities",type:"Planning",status:"Next",priority:"high",due:dateOffset(0),page:"Weekly operating page",notes:"Pick three outcomes that matter.",createdAt:Date.now()},
      {id:id(),title:"Review lecture or meeting notes",type:"Study",status:"Inbox",priority:"medium",due:dateOffset(1),page:"Knowledge review",notes:"Turn rough notes into actions.",createdAt:Date.now()},
      {id:id(),title:"Send follow-up from last discussion",type:"Work",status:"Waiting",priority:"low",due:dateOffset(2),page:"Client / team follow-ups",notes:"Waiting for context.",createdAt:Date.now()}
    ],
    pages: [
      {id:id(),title:"Weekly operating page",category:"Personal OS",status:"Active",due:dateOffset(6),objective:"A single place to decide what gets attention this week.",checklist:"Plan three outcomes\nBlock deep work\nClear admin queue",notes:"Use this page every Monday morning and Friday afternoon."},
      {id:id(),title:"Course / project tracker",category:"Student",status:"Active",due:dateOffset(14),objective:"Track assignments, research, readings, and deadlines.",checklist:"Add active classes or projects\nAttach core resources\nCreate next actions",notes:"Works for semester planning or professional project management."}
    ],
    events: [
      {id:id(),title:"Deep work block",type:"Focus",datetime:dateTimeOffset(0,15,0),duration:"90",location:"Desk",notes:"No messages."},
      {id:id(),title:"Weekly review",type:"Review",datetime:dateTimeOffset(5,17,30),duration:"45",location:"",notes:"Close loops and plan the next week."}
    ],
    notes: [
      {id:id(),title:"Meeting notes template",tags:"meeting, work",body:"## Context\n\n## Decisions\n\n## Action items\n- [ ] \n\n## Follow-up",updatedAt:Date.now()},
      {id:id(),title:"Study note template",tags:"study, revision",body:"## Topic\n\n## Key ideas\n\n## Examples\n\n## Questions to revisit",updatedAt:Date.now()}
    ]
  };
  var ui = {view:"dashboard",search:"",taskMode:"board",noteId:null,calYear:today.getFullYear(),calMonth:today.getMonth()};

  var NAV = [
    ["dashboard","Dashboard",iconHome],
    ["tasks","Tasks",iconTasks],
    ["pages","Pages",iconPages],
    ["calendar","Calendar",iconCalendar],
    ["notes","Notes",iconNotes],
    ["review","Review",iconReview]
  ];
  var STATUSES = ["Inbox","Next","Waiting","Done"];
  var PRIORITIES = {high:"High",medium:"Medium",low:"Low"};
  var MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  var DOW = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

  function id(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
  function pad(n){return String(n).padStart(2,"0")}
  function dateOffset(days){var d=new Date();d.setDate(d.getDate()+days);return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())}
  function dateTimeOffset(days,h,m){var d=new Date();d.setDate(d.getDate()+days);d.setHours(h,m,0,0);return d.toISOString()}
  function todayKey(){return dateOffset(0)}
  function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
  function fmtDate(key){if(!key)return "No date";var d=new Date(key+"T00:00:00");return d.toLocaleDateString("en-US",{month:"short",day:"numeric"})}
  function fmtLong(key){if(!key)return "No date";var d=new Date(key+"T00:00:00");return d.toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"})}
  function fmtTime(iso){return new Date(iso).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"})}
  function keyFromIso(iso){var d=new Date(iso);return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())}
  function matches(text){return !ui.search || String(text).toLowerCase().indexOf(ui.search.toLowerCase())>-1}
  function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(state))}
  function load(){var raw=localStorage.getItem(STORAGE_KEY);if(raw){try{state=Object.assign(state,JSON.parse(raw))}catch(e){}}}
  function toast(msg){var el=document.getElementById("toast");el.textContent=msg;el.classList.add("show");clearTimeout(toast._t);toast._t=setTimeout(function(){el.classList.remove("show")},2100)}

  function iconHome(){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h5v-6h4v6h5V9.5"/></svg>'}
  function iconTasks(){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 6h11M9 12h11M9 18h11"/><path d="m3.5 6 1 1 2-2M3.5 12l1 1 2-2M3.5 18l1 1 2-2"/></svg>'}
  function iconPages(){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 2.5H6a2 2 0 0 0-2 2v15A2 2 0 0 0 6 21.5h12a2 2 0 0 0 2-2V8.5z"/><path d="M14 2.5v6h6M8 13h8M8 17h6"/></svg>'}
  function iconCalendar(){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4.5" width="18" height="17" rx="2"/><path d="M16 2.5v4M8 2.5v4M3 10h18"/></svg>'}
  function iconNotes(){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4.5 4.5h15v15h-15z"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>'}
  function iconReview(){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 19V5M10 19V9M16 19V3M22 19H2"/></svg>'}
  function plus(){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>'}
  function chevron(dir){return dir<0?"‹":"›"}

  function renderNav(){
    document.getElementById("navList").innerHTML = NAV.map(function(n){
      var count = n[0]==="tasks" ? state.tasks.filter(function(t){return t.status!=="Done"}).length :
        n[0]==="pages" ? state.pages.length : n[0]==="notes" ? state.notes.length :
        n[0]==="calendar" ? state.events.length : "";
      return '<button class="nav-btn '+(ui.view===n[0]?"active":"")+'" onclick="Desk.go(\''+n[0]+'\')">'+n[2]()+'<span>'+n[1]+'</span>'+(count!==""?'<span class="nav-count">'+count+'</span>':"")+'</button>';
    }).join("");
  }

  function header(eyebrow,title,sub,action){
    return '<div class="view-header"><div><div class="eyebrow">'+eyebrow+'</div><h1>'+title+'</h1><p class="sub">'+sub+'</p></div>'+(action||"")+'</div>';
  }

  function filteredTasks(){
    return state.tasks.filter(function(t){return matches([t.title,t.type,t.status,t.priority,t.page,t.notes].join(" "))});
  }
  function filteredPages(){
    return state.pages.filter(function(p){return matches([p.title,p.category,p.objective,p.notes,p.checklist].join(" "))});
  }
  function filteredNotes(){
    return state.notes.filter(function(n){return matches([n.title,n.tags,n.body].join(" "))});
  }

  function renderDashboard(){
    var open=state.tasks.filter(function(t){return t.status!=="Done"}).length;
    var dueToday=state.tasks.filter(function(t){return t.status!=="Done"&&t.due===todayKey()}).length;
    var activePages=state.pages.filter(function(p){return p.status==="Active"}).length;
    var eventsToday=state.events.filter(function(e){return keyFromIso(e.datetime)===todayKey()}).length;
    var priority=state.tasks.filter(function(t){return t.status!=="Done"}).sort(function(a,b){return (a.due||"9999").localeCompare(b.due||"9999")}).slice(0,5);
    var timeline=state.events.slice().sort(function(a,b){return new Date(a.datetime)-new Date(b.datetime)}).filter(function(e){return keyFromIso(e.datetime)>=todayKey()}).slice(0,5);
    return header("Today",greeting(),new Date().toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"}),'<button class="btn gold" onclick="Desk.openTaskForm()">'+plus()+'New task</button>')+
      '<div class="stats">'+stat(open,"Open tasks")+stat(dueToday,"Due today")+stat(activePages,"Active pages")+stat(eventsToday,"Events today")+'</div>'+
      '<form class="quick-add" onsubmit="Desk.quickAddTask(event)"><input id="quickTitle" placeholder="Quick task, assignment, or follow-up"><select id="quickType"><option>Study</option><option>Work</option><option>Admin</option><option>Planning</option></select><input id="quickDue" type="date" value="'+todayKey()+'"><button class="btn" type="submit">Add</button></form>'+
      '<div class="dashboard-grid"><div class="panel"><h2 class="section-title">Priority queue</h2>'+taskRows(priority)+'</div><div class="panel"><h2 class="section-title">Upcoming schedule</h2>'+eventRows(timeline)+'</div></div>';
  }
  function greeting(){var h=new Date().getHours();return h<12?"Good morning":h<17?"Good afternoon":"Good evening"}
  function stat(n,label){return '<div class="stat"><strong>'+n+'</strong><span>'+label+'</span></div>'}

  function taskRows(list){
    if(!list.length)return empty("Nothing urgent","Add tasks or due dates and your desk will organize them here.");
    return '<div class="list">'+list.map(function(t){
      return '<div class="row"><button class="check '+(t.status==="Done"?"done":"")+'" onclick="Desk.toggleDone(\''+t.id+'\')" title="Mark done">'+(t.status==="Done"?"✓":"")+'</button><div class="row-main"><div class="row-title">'+esc(t.title)+'</div><div class="row-meta"><span class="pill '+t.priority+'">'+PRIORITIES[t.priority]+'</span><span>'+esc(t.type)+'</span><span>'+fmtLong(t.due)+'</span>'+(t.page?'<span>'+esc(t.page)+'</span>':"")+'</div></div><button class="icon-btn" onclick="Desk.deleteTask(\''+t.id+'\')" title="Delete">×</button></div>';
    }).join("")+'</div>';
  }
  function eventRows(list){
    if(!list.length)return empty("No events planned","Add a class, meeting, deadline, or focus block.");
    return '<div class="list">'+list.map(function(e){return '<div class="event-row"><div class="row-main"><div class="row-title">'+esc(e.title)+'</div><div class="row-meta"><span class="pill blue">'+esc(e.type)+'</span><span>'+fmtLong(keyFromIso(e.datetime))+' at '+fmtTime(e.datetime)+'</span>'+(e.duration?'<span>'+esc(e.duration)+' min</span>':"")+'</div></div><button class="icon-btn" onclick="Desk.deleteEvent(\''+e.id+'\')" title="Delete">×</button></div>'}).join("")+'</div>';
  }
  function empty(title,sub){return '<div class="empty"><h3>'+esc(title)+'</h3><p>'+esc(sub)+'</p></div>'}

  function renderTasks(){
    var action='<div class="form-actions"><button class="btn ghost" onclick="Desk.setTaskMode(\''+(ui.taskMode==="board"?"list":"board")+'\')">'+(ui.taskMode==="board"?"List view":"Board view")+'</button><button class="btn gold" onclick="Desk.openTaskForm()">'+plus()+'New task</button></div>';
    var tasks=filteredTasks();
    return header("Action system","Tasks and deadlines","Manage assignments, deliverables, admin, and waiting items.",action)+
      (ui.taskMode==="board"?renderBoard(tasks):taskRows(tasks));
  }
  function renderBoard(tasks){
    return '<div class="board">'+STATUSES.map(function(s){
      var items=tasks.filter(function(t){return t.status===s});
      return '<section class="column"><div class="column-head"><span>'+s+'</span><span>'+items.length+'</span></div>'+
        (items.length?items.map(renderTaskCard).join(""):empty("Clear",""))+'</section>';
    }).join("")+'</div>';
  }
  function renderTaskCard(t){
    var idx=STATUSES.indexOf(t.status);
    return '<article class="task-card '+(t.status==="Done"?"done":"")+'"><div class="task-title">'+esc(t.title)+'</div><div class="row-meta"><span class="pill '+t.priority+'">'+PRIORITIES[t.priority]+'</span><span>'+esc(t.type)+'</span><span>'+fmtDate(t.due)+'</span></div>'+(t.notes?'<div class="page-body">'+esc(t.notes)+'</div>':"")+'<div class="task-actions">'+
      '<button class="btn small ghost" '+(idx===0?"disabled":"")+' onclick="Desk.moveTask(\''+t.id+'\',-1)">Back</button>'+
      '<button class="btn small ghost" '+(idx===STATUSES.length-1?"disabled":"")+' onclick="Desk.moveTask(\''+t.id+'\',1)">Next</button>'+
      '<button class="btn small danger" onclick="Desk.deleteTask(\''+t.id+'\')">Delete</button></div></article>';
  }

  function renderPages(){
    return header("Notion-style pages","Study and work pages","Create structured pages for courses, projects, meetings, research, and weekly planning.",'<button class="btn gold" onclick="Desk.openPageForm()">'+plus()+'New page</button>')+
      '<div class="page-grid">'+(filteredPages().length?filteredPages().map(function(p){return '<article class="page-row"><div class="row-main"><div class="row-meta"><span class="pill violet">'+esc(p.category)+'</span><span>'+esc(p.status)+'</span><span>'+fmtDate(p.due)+'</span></div><div class="row-title">'+esc(p.title)+'</div><div class="page-body">'+esc(p.objective)+'</div><div class="form-actions"><button class="btn small ghost" onclick="Desk.viewPage(\''+p.id+'\')">Open</button><button class="btn small ghost" onclick="Desk.openPageForm(\''+p.id+'\')">Edit</button><button class="btn small danger" onclick="Desk.deletePage(\''+p.id+'\')">Delete</button></div></div></article>'}).join(""):empty("No pages yet","Create one page for each class, project, client, or personal system."))+'</div>';
  }

  function renderPageDoc(p){
    var tasks=state.tasks.filter(function(t){return t.page===p.title});
    return header("Workspace page",esc(p.title),esc(p.objective),'<div class="form-actions"><button class="btn ghost" onclick="Desk.go(\'pages\')">Back</button><button class="btn ghost" onclick="Desk.copyPage(\''+p.id+'\')">Copy</button><button class="btn ghost" onclick="Desk.downloadPage(\''+p.id+'\')">Markdown</button><button class="btn ghost" onclick="Desk.downloadPagePdf(\''+p.id+'\')">PDF</button><button class="btn ghost" onclick="Desk.sharePagePdf(\''+p.id+'\')">Share PDF</button><button class="btn ghost" onclick="Desk.sharePage(\''+p.id+'\')">Share link</button><button class="btn gold" onclick="Desk.openPageForm(\''+p.id+'\')">Edit page</button></div>')+
      pageDocHtml(p,tasks);
  }

  function pageDocHtml(p,tasks){
    return '<div class="editor doc-page"><div class="row-meta"><span class="pill violet">'+esc(p.category)+'</span><span>'+esc(p.status)+'</span><span>Due '+fmtLong(p.due)+'</span></div><h2 class="section-title">Objective</h2><p class="page-body">'+esc(p.objective||"No objective added.").replace(/\n/g,"<br>")+'</p><h2 class="section-title">Checklist</h2><ul>'+esc(p.checklist||"").split("\n").filter(Boolean).map(function(x){return '<li>'+x+'</li>'}).join("")+'</ul><h2 class="section-title">Notes</h2><p class="page-body">'+esc(p.notes||"No notes added.").replace(/\n/g,"<br>")+'</p><h2 class="section-title">Linked tasks</h2>'+taskRows(tasks)+'</div>';
  }

  function pagePlainText(p){
    var tasks=state.tasks.filter(function(t){return t.page===p.title});
    var lines=["# "+p.title,"","Category: "+p.category,"Status: "+p.status,"Target date: "+(p.due||"None"),"","## Objective",p.objective||"",""];
    lines.push("## Checklist");
    (p.checklist||"").split("\n").filter(Boolean).forEach(function(x){lines.push("- "+x)});
    lines.push("","## Notes",p.notes||"");
    lines.push("","## Linked tasks");
    if(tasks.length){tasks.forEach(function(t){lines.push("- ["+(t.status==="Done"?"x":" ")+"] "+t.title+" ("+t.status+", "+t.priority+", due "+(t.due||"none")+")")})}
    else lines.push("- None");
    return lines.join("\n");
  }

  function renderCalendar(){
    var first=new Date(ui.calYear,ui.calMonth,1), start=first.getDay(), days=new Date(ui.calYear,ui.calMonth+1,0).getDate(), prevDays=new Date(ui.calYear,ui.calMonth,0).getDate();
    var cells=[];
    for(var i=start-1;i>=0;i--)cells.push({day:prevDays-i,out:true,date:new Date(ui.calYear,ui.calMonth-1,prevDays-i)});
    for(var d=1;d<=days;d++)cells.push({day:d,out:false,date:new Date(ui.calYear,ui.calMonth,d)});
    var nextDay=1;
    while(cells.length%7!==0)cells.push({day:nextDay,out:true,date:new Date(ui.calYear,ui.calMonth+1,nextDay++)});
    return header("Schedule","Calendar","See meetings, focus blocks, classes, and task deadlines together.",'<button class="btn gold" onclick="Desk.openEventForm()">'+plus()+'New event</button>')+
      '<div class="calendar-wrap"><div class="calendar-toolbar"><button class="icon-btn" onclick="Desk.shiftMonth(-1)">'+chevron(-1)+'</button><div class="calendar-title">'+MONTHS[ui.calMonth]+' '+ui.calYear+'</div><button class="icon-btn" onclick="Desk.shiftMonth(1)">'+chevron(1)+'</button></div><div class="calendar-grid">'+DOW.map(function(x){return '<div class="dow">'+x+'</div>'}).join("")+cells.map(renderDay).join("")+'</div></div>';
  }
  function renderDay(c){
    var key=c.date.getFullYear()+"-"+pad(c.date.getMonth()+1)+"-"+pad(c.date.getDate());
    var evs=state.events.filter(function(e){return keyFromIso(e.datetime)===key});
    var tasks=state.tasks.filter(function(t){return t.due===key&&t.status!=="Done"});
    return '<div class="day '+(c.out?"out ":"")+(key===todayKey()?"today":"")+'"><div class="day-num">'+c.day+'</div>'+evs.slice(0,2).map(function(e){return '<button class="cal-chip" onclick="Desk.openEventForm(\''+e.id+'\')">'+esc(e.title)+'</button>'}).join("")+tasks.slice(0,2).map(function(t){return '<button class="cal-chip task" onclick="Desk.openTaskForm(\''+t.id+'\')">'+esc(t.title)+'</button>'}).join("")+'</div>';
  }

  function renderNotes(){
    if(!ui.noteId && state.notes[0])ui.noteId=state.notes[0].id;
    var notes=filteredNotes(), active=state.notes.filter(function(n){return n.id===ui.noteId})[0]||notes[0];
    return header("Knowledge base","Notes","Keep meeting notes, study notes, decisions, research, and reusable templates.",'<button class="btn gold" onclick="Desk.newNote()">'+plus()+'New note</button>')+
      '<div class="note-layout"><div class="note-list">'+(notes.length?notes.map(function(n){return '<button class="note-row '+(active&&active.id===n.id?"active":"")+'" onclick="Desk.selectNote(\''+n.id+'\')"><div class="row-main"><div class="row-title">'+esc(n.title)+'</div><div class="row-meta"><span>'+esc(n.tags||"No tags")+'</span></div></div></button>'}).join(""):empty("No notes","Create a note to start your knowledge base."))+'</div>'+(active?noteEditor(active):"")+'</div>';
  }
  function noteEditor(n){
    return '<form class="editor" onsubmit="Desk.saveNote(event,\''+n.id+'\')"><div class="field"><label>Title</label><input id="noteTitle" value="'+esc(n.title)+'"></div><div class="field"><label>Tags</label><input id="noteTags" value="'+esc(n.tags)+'" placeholder="study, meeting, research"></div><div class="field"><label>Body</label><textarea id="noteBody" style="min-height:330px">'+esc(n.body)+'</textarea></div><div class="form-actions"><button class="btn gold" type="submit">Save note</button><button class="btn ghost" type="button" onclick="Desk.downloadNote(\''+n.id+'\')">Download markdown</button><button class="btn danger" type="button" onclick="Desk.deleteNote(\''+n.id+'\')">Delete</button></div></form>';
  }

  function renderReview(){
    var done=state.tasks.filter(function(t){return t.status==="Done"}).length;
    var overdue=state.tasks.filter(function(t){return t.status!=="Done"&&t.due&&t.due<todayKey()}).length;
    var waiting=state.tasks.filter(function(t){return t.status==="Waiting"}).length;
    return header("Weekly review","Close loops and reset","Use this page at the end of the week to clean up your system and choose the next focus.","")+
      '<div class="review-grid">'+
      reviewBox("1. Wins",done+" completed tasks","What moved forward this week? Capture evidence in notes.")+
      reviewBox("2. Loose ends",overdue+" overdue, "+waiting+" waiting","Reschedule, delegate, or delete anything that no longer matters.")+
      reviewBox("3. Next week",state.pages.filter(function(p){return p.status==="Active"}).length+" active pages","Pick the pages and outcomes that deserve focused attention.")+
      '</div>';
  }
  function reviewBox(title,metric,body){return '<div class="review-box"><h3>'+title+'</h3><div class="stat" style="box-shadow:none;margin-bottom:12px"><strong>'+esc(metric)+'</strong><span>Status</span></div><p class="sub">'+esc(body)+'</p></div>'}

  function render(){
    renderNav();
    var root=document.getElementById("viewRoot");
    if(ui.view.indexOf("page:")===0){
      var page=state.pages.filter(function(p){return p.id===ui.view.slice(5)})[0];
      root.innerHTML=page?renderPageDoc(page):renderPages();
      return;
    }
    root.innerHTML = ui.view==="tasks"?renderTasks():ui.view==="pages"?renderPages():ui.view==="calendar"?renderCalendar():ui.view==="notes"?renderNotes():ui.view==="review"?renderReview():renderDashboard();
  }

  function modal(title,body){
    document.getElementById("modalBox").innerHTML='<div class="modal-head"><h2 id="modalTitle">'+title+'</h2><button class="icon-btn" onclick="Desk.closeModal()" aria-label="Close">×</button></div>'+body;
    document.getElementById("modal").classList.add("open");
  }
  function closeModal(){document.getElementById("modal").classList.remove("open")}

  function taskForm(existing){
    var t=existing||{title:"",type:"Study",status:"Inbox",priority:"medium",due:todayKey(),page:"",notes:""};
    modal(existing?"Edit task":"New task",'<form onsubmit="Desk.saveTask(event,\''+(existing?existing.id:"")+'\')"><div class="form-grid"><div class="field full"><label>Task</label><input id="tf-title" value="'+esc(t.title)+'" required></div><div class="field"><label>Type</label><select id="tf-type">'+opts(["Study","Work","Admin","Planning","Personal"],t.type)+'</select></div><div class="field"><label>Status</label><select id="tf-status">'+opts(STATUSES,t.status)+'</select></div><div class="field"><label>Priority</label><select id="tf-priority">'+opts(["high","medium","low"],t.priority)+'</select></div><div class="field"><label>Due date</label><input id="tf-due" type="date" value="'+esc(t.due)+'"></div><div class="field full"><label>Linked page</label><input id="tf-page" list="pageNames" value="'+esc(t.page)+'"><datalist id="pageNames">'+state.pages.map(function(p){return '<option value="'+esc(p.title)+'"></option>'}).join("")+'</datalist></div><div class="field full"><label>Notes</label><textarea id="tf-notes">'+esc(t.notes)+'</textarea></div></div><div class="form-actions"><button class="btn gold" type="submit">Save task</button><button class="btn ghost" type="button" onclick="Desk.closeModal()">Cancel</button></div></form>');
  }
  function pageForm(existing){
    var p=existing||{title:"",category:"Project",status:"Active",due:dateOffset(7),objective:"",checklist:"",notes:""};
    modal(existing?"Edit page":"New page",'<form onsubmit="Desk.savePage(event,\''+(existing?existing.id:"")+'\')"><div class="form-grid"><div class="field full"><label>Page title</label><input id="pf-title" value="'+esc(p.title)+'" required></div><div class="field"><label>Category</label><select id="pf-category">'+opts(["Project","Course","Meeting","Research","Personal OS","Client"],p.category)+'</select></div><div class="field"><label>Status</label><select id="pf-status">'+opts(["Active","Paused","Archived"],p.status)+'</select></div><div class="field"><label>Target date</label><input id="pf-due" type="date" value="'+esc(p.due)+'"></div><div class="field full"><label>Objective</label><textarea id="pf-objective">'+esc(p.objective)+'</textarea></div><div class="field full"><label>Checklist</label><textarea id="pf-checklist" placeholder="One item per line">'+esc(p.checklist)+'</textarea></div><div class="field full"><label>Notes</label><textarea id="pf-notes">'+esc(p.notes)+'</textarea></div></div><div class="form-actions"><button class="btn gold" type="submit">Save page</button><button class="btn ghost" type="button" onclick="Desk.closeModal()">Cancel</button></div></form>');
  }
  function eventForm(existing){
    var e=existing||{title:"",type:"Meeting",datetime:new Date().toISOString(),duration:"30",location:"",notes:""};
    var dt=new Date(e.datetime);var local=dt.getFullYear()+"-"+pad(dt.getMonth()+1)+"-"+pad(dt.getDate())+"T"+pad(dt.getHours())+":"+pad(dt.getMinutes());
    modal(existing?"Edit event":"New event",'<form onsubmit="Desk.saveEvent(event,\''+(existing?existing.id:"")+'\')"><div class="form-grid"><div class="field full"><label>Event</label><input id="ef-title" value="'+esc(e.title)+'" required></div><div class="field"><label>Type</label><select id="ef-type">'+opts(["Meeting","Class","Focus","Deadline","Review","Personal"],e.type)+'</select></div><div class="field"><label>When</label><input id="ef-when" type="datetime-local" value="'+local+'" required></div><div class="field"><label>Duration minutes</label><input id="ef-duration" type="number" min="0" value="'+esc(e.duration)+'"></div><div class="field"><label>Location</label><input id="ef-location" value="'+esc(e.location)+'"></div><div class="field full"><label>Notes</label><textarea id="ef-notes">'+esc(e.notes)+'</textarea></div></div><div class="form-actions"><button class="btn gold" type="submit">Save event</button><button class="btn ghost" type="button" onclick="Desk.closeModal()">Cancel</button></div></form>');
  }
  function opts(list,current){return list.map(function(x){return '<option value="'+esc(x)+'" '+(x===current?"selected":"")+'>'+esc(x[0].toUpperCase()+x.slice(1))+'</option>'}).join("")}

  function download(filename,text,type){var blob=new Blob([text],{type:type||"text/plain"});var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=filename;a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},500)}
  function downloadBlob(filename,blob){var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=filename;a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},500)}
  function slug(s){return String(s||"page").replace(/[^a-z0-9]+/gi,"-").replace(/^-|-$/g,"").toLowerCase()||"page"}
  function copyText(text,label){
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(function(){toast(label+" copied")}).catch(function(){fallbackCopy(text,label)})}
    else fallbackCopy(text,label);
  }
  function fallbackCopy(text,label){
    var ta=document.createElement("textarea");ta.value=text;ta.style.position="fixed";ta.style.left="-9999px";document.body.appendChild(ta);ta.select();document.execCommand("copy");document.body.removeChild(ta);toast(label+" copied");
  }
  function encodeShare(obj){try{return btoa(unescape(encodeURIComponent(JSON.stringify(obj))))}catch(e){return null}}
  function decodeShare(str){try{return JSON.parse(decodeURIComponent(escape(atob(str))))}catch(e){return null}}
  function pdfText(s){return String(s||"").replace(/[^\x20-\x7E\n]/g,"-").replace(/[\\()]/g,function(c){return "\\"+c})}
  function wrapLine(line,max){
    var words=String(line).split(/\s+/), lines=[], cur="";
    words.forEach(function(w){if((cur+" "+w).trim().length>max){if(cur)lines.push(cur);cur=w}else cur=(cur+" "+w).trim()});
    lines.push(cur);
    return lines;
  }
  function makePdf(title,text){
    var source=(title+"\n\n"+text).split("\n"), wrapped=[];
    source.forEach(function(line){if(!line.trim())wrapped.push("");else wrapLine(line,88).forEach(function(x){wrapped.push(x)})});
    var pages=[];
    for(var i=0;i<wrapped.length;i+=44)pages.push(wrapped.slice(i,i+44));
    if(!pages.length)pages=[[""]];
    var objects=["<< /Type /Catalog /Pages 2 0 R >>","<< /Type /Pages /Kids "+pages.map(function(_,i){return (4+i*2)+" 0 R"}).join(" ")+" /Count "+pages.length+" >>","<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"];
    pages.forEach(function(lines,i){
      var content="BT /F1 11 Tf 50 770 Td 14 TL ";
      lines.forEach(function(line){content+="("+pdfText(line)+") Tj T* "});
      content+="ET";
      objects.push("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents "+(5+i*2)+" 0 R >>");
      objects.push("<< /Length "+content.length+" >>\nstream\n"+content+"\nendstream");
    });
    var pdf="%PDF-1.4\n", offsets=[0];
    objects.forEach(function(obj,i){offsets.push(pdf.length);pdf+=(i+1)+" 0 obj\n"+obj+"\nendobj\n"});
    var xref=pdf.length;
    pdf+="xref\n0 "+(objects.length+1)+"\n0000000000 65535 f \n";
    for(var j=1;j<offsets.length;j++)pdf+=String(offsets[j]).padStart(10,"0")+" 00000 n \n";
    pdf+="trailer\n<< /Size "+(objects.length+1)+" /Root 1 0 R >>\nstartxref\n"+xref+"\n%%EOF";
    return new Blob([pdf],{type:"application/pdf"});
  }
  function trySharedPage(){
    var hash=window.location.hash||"";
    if(hash.indexOf("#page=")!==0)return false;
    var p=decodeShare(hash.slice(6));
    if(!p||!p.title)return false;
    document.body.innerHTML='<main class="main" style="max-width:860px;margin:0 auto;"><div class="view-header"><div><div class="eyebrow">Shared Management Desk page</div><h1>'+esc(p.title)+'</h1><p class="sub">'+esc(p.objective||"Read-only page")+'</p></div><button class="btn ghost" onclick="window.print()">Print</button></div>'+pageDocHtml(p,[])+'</main>';
    return true;
  }

  window.Desk = {
    go:function(v){ui.view=v;render()},
    setSearch:function(v){ui.search=v;render()},
    setTaskMode:function(v){ui.taskMode=v;render()},
    quickAddTask:function(e){e.preventDefault();var title=document.getElementById("quickTitle").value.trim();if(!title)return;state.tasks.unshift({id:id(),title:title,type:document.getElementById("quickType").value,status:"Inbox",priority:"medium",due:document.getElementById("quickDue").value,page:"",notes:"",createdAt:Date.now()});save();render();toast("Task added")},
    openTaskForm:function(taskId){taskForm(state.tasks.filter(function(t){return t.id===taskId})[0])},
    saveTask:function(e,taskId){e.preventDefault();var item={id:taskId||id(),title:val("tf-title"),type:val("tf-type"),status:val("tf-status"),priority:val("tf-priority"),due:val("tf-due"),page:val("tf-page"),notes:val("tf-notes"),createdAt:Date.now()};state.tasks=taskId?state.tasks.map(function(t){return t.id===taskId?Object.assign(t,item):t}):[item].concat(state.tasks);save();closeModal();render();toast("Task saved")},
    moveTask:function(taskId,delta){state.tasks.forEach(function(t){if(t.id===taskId){t.status=STATUSES[Math.max(0,Math.min(STATUSES.length-1,STATUSES.indexOf(t.status)+delta))]}});save();render()},
    toggleDone:function(taskId){state.tasks.forEach(function(t){if(t.id===taskId)t.status=t.status==="Done"?"Next":"Done"});save();render()},
    deleteTask:function(taskId){state.tasks=state.tasks.filter(function(t){return t.id!==taskId});save();render();toast("Task deleted")},
    openPageForm:function(pageId){pageForm(state.pages.filter(function(p){return p.id===pageId})[0])},
    savePage:function(e,pageId){e.preventDefault();var item={id:pageId||id(),title:val("pf-title"),category:val("pf-category"),status:val("pf-status"),due:val("pf-due"),objective:val("pf-objective"),checklist:val("pf-checklist"),notes:val("pf-notes")};state.pages=pageId?state.pages.map(function(p){return p.id===pageId?item:p}):[item].concat(state.pages);save();closeModal();render();toast("Page saved")},
    viewPage:function(id){ui.view="page:"+id;render()},
    deletePage:function(id){state.pages=state.pages.filter(function(p){return p.id!==id});save();render();toast("Page deleted")},
    copyPage:function(id){var p=state.pages.filter(function(x){return x.id===id})[0];if(p)copyText(pagePlainText(p),"Page")},
    downloadPage:function(id){var p=state.pages.filter(function(x){return x.id===id})[0];if(p)download(slug(p.title)+".md",pagePlainText(p),"text/markdown")},
    downloadPagePdf:function(id){var p=state.pages.filter(function(x){return x.id===id})[0];if(p){downloadBlob(slug(p.title)+".pdf",makePdf(p.title,pagePlainText(p)));toast("PDF created")}},
    sharePagePdf:function(id){var p=state.pages.filter(function(x){return x.id===id})[0];if(!p)return;var file=new File([makePdf(p.title,pagePlainText(p))],slug(p.title)+".pdf",{type:"application/pdf"});if(navigator.canShare&&navigator.canShare({files:[file]})&&navigator.share){navigator.share({files:[file],title:p.title,text:"Management Desk page"}).catch(function(){})}else{downloadBlob(file.name,file);toast("PDF downloaded for sharing")}},
    sharePage:function(id){var p=state.pages.filter(function(x){return x.id===id})[0];if(!p)return;var encoded=encodeShare(p);if(!encoded){toast("Could not create link");return}copyText(window.location.origin+window.location.pathname+"#page="+encoded,"Share link")},
    openEventForm:function(eventId){eventForm(state.events.filter(function(e){return e.id===eventId})[0])},
    saveEvent:function(e,eventId){e.preventDefault();var item={id:eventId||id(),title:val("ef-title"),type:val("ef-type"),datetime:new Date(val("ef-when")).toISOString(),duration:val("ef-duration"),location:val("ef-location"),notes:val("ef-notes")};state.events=eventId?state.events.map(function(x){return x.id===eventId?item:x}):[item].concat(state.events);save();closeModal();render();toast("Event saved")},
    deleteEvent:function(id){state.events=state.events.filter(function(e){return e.id!==id});save();render();toast("Event deleted")},
    shiftMonth:function(delta){var d=new Date(ui.calYear,ui.calMonth+delta,1);ui.calYear=d.getFullYear();ui.calMonth=d.getMonth();render()},
    newNote:function(){var n={id:id(),title:"Untitled note",tags:"",body:"",updatedAt:Date.now()};state.notes.unshift(n);ui.noteId=n.id;save();render()},
    selectNote:function(id){ui.noteId=id;render()},
    saveNote:function(e,id){e.preventDefault();state.notes=state.notes.map(function(n){return n.id===id?{id:id,title:val("noteTitle"),tags:val("noteTags"),body:val("noteBody"),updatedAt:Date.now()}:n});save();render();toast("Note saved")},
    downloadNote:function(id){var n=state.notes.filter(function(x){return x.id===id})[0];if(n)download(n.title.replace(/[^a-z0-9]+/gi,"-").toLowerCase()+".md","# "+n.title+"\n\nTags: "+n.tags+"\n\n"+n.body,"text/markdown")},
    deleteNote:function(id){state.notes=state.notes.filter(function(n){return n.id!==id});ui.noteId=state.notes[0]&&state.notes[0].id;save();render();toast("Note deleted")},
    resetData:function(){if(confirm("Delete all locally saved Management Desk data?")){localStorage.removeItem(STORAGE_KEY);location.reload()}},
    closeModal:closeModal
  };
  function val(id){return document.getElementById(id).value.trim()}

  if("serviceWorker" in navigator){navigator.serviceWorker.register("sw.js").catch(function(){})}
  document.getElementById("modal").addEventListener("click",function(e){if(e.target.id==="modal")closeModal()});
  if(!trySharedPage()){
    load();
    render();
  }
})();
