(function() {
  // Wait for ui module to finish loading; monkey-patch the internals
  // Strategy: extend FM.ui with new screen renderers, then hook into show()

  // 1. Screen functions (use FM.state directly since FM is global)

  FM.ui._screenYouth = function() {
    var div = document.createElement('div'); div.className='fm-screen';
    var tid = FM.state.myTeamId;
    var youth = FM.youth ? FM.youth.getYouthSquad(tid) : [];
    var h2 = document.createElement('h2'); h2.className='fm-screen__title';
    h2.textContent = 'YOUTH ACADEMY — ' + youth.length + ' PROSPECTS';
    div.appendChild(h2);
    if (!youth.length) {
      var p = document.createElement('p'); p.style.cssText='color:var(--fm-text1);padding:1rem';
      p.textContent = 'No youth players. New intake arrives at the start of each season.';
      div.appendChild(p);
    } else {
      var table = document.createElement('table'); table.className='fm-table';
      var head = document.createElement('thead');
      head.innerHTML = '<tr><th>NAME</th><th>POS</th><th>AGE</th><th>CA</th><th>PA</th><th>POTENTIAL</th><th></th><th></th></tr>';
      table.appendChild(head);
      var tbody = document.createElement('tbody');
      youth.forEach(function(p) {
        if (!p) return;
        var tr = document.createElement('tr');
        var stars = Math.round(((p.pa||60) - (p.ca||40)) / 10); stars = Math.max(1,Math.min(5,stars));
        var starsStr = ''; for(var s=0;s<stars;s++) starsStr+='★';
        tr.innerHTML = '<td>'+(p.name||'?')+'</td><td>'+(p.posDetail||p.pos||'?')+'</td><td>'+(p.age||'?')+'</td><td>'+(p.ca||'?')+'</td><td>'+(p.pa||'?')+'</td><td style="color:var(--fm-accent)">'+starsStr+'</td>';
        var promCell = document.createElement('td');
        var promBtn = document.createElement('button'); promBtn.className='fm-btn fm-btn--primary'; promBtn.style.fontSize='0.7rem'; promBtn.textContent='PROMOTE';
        (function(pid){ promBtn.addEventListener('click', function(){ if(FM.youth) FM.youth.promoteYouth(pid); FM.ui._screenYouth && (FM.ui.show ? FM.ui.show('youth') : FM.ui._screenYouth()); }); })(p.id);
        promCell.appendChild(promBtn); tr.appendChild(promCell);
        var relCell = document.createElement('td');
        var relBtn = document.createElement('button'); relBtn.className='fm-btn fm-btn--ghost'; relBtn.style.fontSize='0.7rem'; relBtn.textContent='RELEASE';
        (function(pid){ relBtn.addEventListener('click', function(){ if(FM.youth) FM.youth.rejectYouth(pid); FM.ui._screenYouth && FM.ui.show('youth'); }); })(p.id);
        relCell.appendChild(relBtn); tr.appendChild(relCell);
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      div.appendChild(table);
    }
    var screenEl = document.getElementById('screen');
    if (screenEl) { screenEl.innerHTML=''; screenEl.appendChild(div); }
    document.title = 'Youth Academy';
  };

  FM.ui._screenScouts = function() {
    var div = document.createElement('div'); div.className='fm-screen';
    var h2 = document.createElement('h2'); h2.className='fm-screen__title';
    var scouts = FM.scout ? FM.scout.getScouts() : [];
    h2.textContent = 'SCOUTING — ' + scouts.length + '/3 SCOUTS';
    div.appendChild(h2);
    var leagues = (FM.state.leagues||[]).map(function(l){return {id:l.id,name:l.name};});

    scouts.forEach(function(scout) {
      var card = document.createElement('div'); card.className='fm-card'; card.style.cssText='border:1px solid var(--fm-border);padding:0.75rem;margin-bottom:0.5rem';
      var stars=''; for(var s=0;s<scout.skill;s++) stars+='★'; for(var s=scout.skill;s<5;s++) stars+='☆';
      card.innerHTML = '<strong>'+scout.name+'</strong> <span style="color:var(--fm-accent)">'+stars+'</span> | '+(scout.status==='scouting'?'SCOUTING — '+scout.weeksLeft+' weeks left':'IDLE')+' | Wage: £'+(scout.weeklyWage||0)+'/wk<br>';
      if (scout.status==='idle') {
        var sel = document.createElement('select'); sel.className='fm-input'; sel.style.cssText='margin:4px 4px 4px 0;font-size:0.75rem';
        var opt0=document.createElement('option'); opt0.value='any'; opt0.textContent='Any League'; sel.appendChild(opt0);
        leagues.forEach(function(l){ var o=document.createElement('option'); o.value=l.id; o.textContent=l.name; sel.appendChild(o); });
        var wkInput = document.createElement('input'); wkInput.type='number'; wkInput.min=3; wkInput.max=8; wkInput.value=4; wkInput.className='fm-input'; wkInput.style.cssText='width:3rem;margin:4px 4px 4px 0;font-size:0.75rem';
        var sendBtn = document.createElement('button'); sendBtn.className='fm-btn fm-btn--primary'; sendBtn.style.fontSize='0.7rem'; sendBtn.textContent='SEND';
        (function(sc,s,w){ sendBtn.addEventListener('click',function(){ if(FM.scout) FM.scout.sendScout(sc.id, s.value, parseInt(w.value)||4); FM.ui.show('scouts'); }); })(scout,sel,wkInput);
        var fireBtn = document.createElement('button'); fireBtn.className='fm-btn fm-btn--ghost'; fireBtn.style.fontSize='0.7rem'; fireBtn.textContent='FIRE';
        (function(sid){ fireBtn.addEventListener('click',function(){ if(FM.scout) FM.scout.fireScout(sid); FM.ui.show('scouts'); }); })(scout.id);
        card.appendChild(sel); card.appendChild(wkInput); card.appendChild(sendBtn); card.appendChild(document.createTextNode(' ')); card.appendChild(fireBtn);
      } else {
        var recallBtn = document.createElement('button'); recallBtn.className='fm-btn fm-btn--ghost'; recallBtn.style.fontSize='0.7rem'; recallBtn.textContent='RECALL';
        (function(sid){ recallBtn.addEventListener('click',function(){ if(FM.scout) FM.scout.recallScout(sid); FM.ui.show('scouts'); }); })(scout.id);
        card.appendChild(recallBtn);
      }
      if (scout.reports && scout.reports.length) {
        var rh = document.createElement('div'); rh.style.cssText='margin-top:0.5rem;font-size:0.75rem;color:var(--fm-warn)'; rh.textContent = 'REPORTS (' + scout.reports.length + '):';
        card.appendChild(rh);
        scout.reports.forEach(function(r) {
          var rd = document.createElement('div'); rd.style.cssText='padding:2px 0;border-top:1px solid var(--fm-border);font-size:0.7rem';
          rd.textContent = r.name + ' | ' + r.pos + ' | Age '+r.age+' | CA~'+r.caEstimate+' PA~'+r.paEstimate+' | '+r.teamName + ' — ' + r.summary;
          card.appendChild(rd);
        });
      }
      div.appendChild(card);
    });

    if (scouts.length < 3) {
      var hireDiv = document.createElement('div'); hireDiv.style.cssText='margin-top:1rem;padding:0.75rem;border:1px solid var(--fm-border)';
      var hh = document.createElement('h3'); hh.style.cssText='color:var(--fm-text1);margin-bottom:0.5rem;font-size:0.85rem'; hh.textContent='HIRE SCOUT';
      hireDiv.appendChild(hh);
      [{skill:2,cost:50000,wage:4000},{skill:3,cost:75000,wage:6000},{skill:4,cost:100000,wage:8000}].forEach(function(tier){
        var b = document.createElement('button'); b.className='fm-btn fm-btn--ghost'; b.style.cssText='margin-right:4px;font-size:0.7rem';
        var stars=''; for(var s=0;s<tier.skill;s++) stars+='★';
        b.textContent = stars+' Skill '+tier.skill+' — £'+tier.cost+' fee / £'+tier.wage+'/wk';
        (function(t){ b.addEventListener('click',function(){ if(FM.scout){var r=FM.scout.hireScout('any',t.skill); if(!r.ok) alert(r.reason);} FM.ui.show('scouts'); }); })(tier);
        hireDiv.appendChild(b);
      });
      div.appendChild(hireDiv);
    }
    var backBtn = document.createElement('button'); backBtn.className='fm-btn fm-btn--ghost'; backBtn.style.cssText='margin-top:1rem';
    backBtn.textContent='← BACK'; backBtn.addEventListener('click',function(){FM.ui.show('hub');});
    div.appendChild(backBtn);
    var screenEl = document.getElementById('screen');
    if (screenEl) { screenEl.innerHTML=''; screenEl.appendChild(div); }
  };

  FM.ui._screenPress = function(params) {
    params = params || {};
    var type = params.type || 'title_chances';
    if (!FM.events || !FM.events.pressConference) { FM.ui.show('hub'); return; }
    var conf = FM.events.pressConference(type);
    var div = document.createElement('div'); div.className='fm-screen';
    var h2 = document.createElement('h2'); h2.className='fm-screen__title'; h2.textContent='PRESS CONFERENCE';
    div.appendChild(h2);
    var qEl = document.createElement('p'); qEl.style.cssText='color:var(--fm-warn);margin-bottom:1rem;font-size:0.9rem';
    qEl.textContent = '🎙 ' + (conf.question||'');
    div.appendChild(qEl);
    (conf.choices||[]).forEach(function(choice, i) {
      var b = document.createElement('button'); b.className='fm-btn fm-btn--ghost'; b.style.cssText='display:block;width:100%;margin-bottom:0.5rem;text-align:left';
      b.textContent = (i+1) + '. ' + choice;
      (function(idx){ b.addEventListener('click',function(){ FM.events.pressConference(type, idx); FM.ui.show('hub'); }); })(i);
      div.appendChild(b);
    });
    var screenEl = document.getElementById('screen');
    if (screenEl) { screenEl.innerHTML=''; screenEl.appendChild(div); }
  };

  // 2. Add board confidence bar to hub — patch into existing hub render
  // (show/refresh routing is handled directly by ui.js SCREENS array + renderScreen() switch cases)
  // Hook: after FM.ui module loads, patch screenHub to also show board confidence
  var _origMount = FM.ui.mount;
  if (_origMount) {
    FM.ui.mount = function() {
      _origMount.call(this);
      // After mount, listen for STATE_CHANGED to inject board confidence
      if (FM.bus) {
        FM.bus.on('STATE_CHANGED', function() {
          var bc = FM.state.boardConfidence;
          var bcEl = document.getElementById('fm-board-confidence');
          if (bcEl && bc !== undefined) {
            bcEl.style.width = bc + '%';
            bcEl.style.background = bc < 30 ? 'var(--fm-danger)' : bc < 60 ? 'var(--fm-warn)' : 'var(--fm-accent)';
          }
        });
      }
    };
  }

  // 4. Add nav items for youth and scouts by patching nav rebuild
  // We add entries to the nav dynamically
  var _navObserver = setInterval(function() {
    var nav = document.querySelector('.fm-nav');
    if (!nav) return;
    clearInterval(_navObserver);
    // Add youth nav item
    ['youth', 'scouts'].forEach(function(screen) {
      if (nav.querySelector('[data-screen="'+screen+'"]')) return;
      var b = document.createElement('button');
      b.className = 'fm-nav__item';
      b.setAttribute('data-screen', screen);
      b.textContent = screen === 'youth' ? 'YOUTH' : 'SCOUTS';
      b.addEventListener('click', function(){ FM.ui.show(screen); });
      // Insert before SYSTEM button
      var sysBtn = nav.querySelector('[data-screen="settings"]') || nav.lastElementChild;
      nav.insertBefore(b, sysBtn);
    });
  }, 100);

})();
