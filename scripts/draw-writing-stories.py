"""Draws the A2 picture-story panels (public/images/writing-stories) as simple flat SVGs. Run: python3 scripts/draw-writing-stories.py"""
# Simple flat illustrations in the EnglishCamp palette for A2 picture stories (3 panels each).
import os
OUT=os.path.join(os.path.dirname(__file__),'..','public','images','writing-stories'); os.makedirs(OUT,exist_ok=True)
W,H=320,220
INK='#3b2a6b'; SKIN=['#f1c7a0','#c98e62','#e8b48a','#a8714a']; 
def svg(title,body,bg='#f3efff'):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" role="img" aria-label="{title}"><title>{title}</title><rect width="{W}" height="{H}" rx="18" fill="{bg}"/>{body}</svg>'
def person(x,y,shirt='#7c5cff',skin=0,hair='#3b2a1f',s=1,arm='down',legs='stand',long=False):
    k=SKIN[skin]; g=f'<g transform="translate({x} {y}) scale({s})" stroke="{INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">'
    # legs
    if legs=='run': g+=f'<path d="M-6 40 L-16 62 M6 40 L18 58" fill="none"/>'
    elif legs=='sit': g+=f'<path d="M-6 40 L-6 48 L14 50 M6 40 L6 48 L24 50" fill="none"/>'
    else: g+=f'<path d="M-6 40 L-8 64 M6 40 L8 64" fill="none"/>'
    g+=f'<rect x="-14" y="6" width="28" height="36" rx="10" fill="{shirt}"/>'
    if arm=='up': g+='<path d="M-13 12 L-24 -6 M13 12 L24 -6" fill="none"/>'
    elif arm=='forward': g+='<path d="M-13 14 L-22 30 M13 14 L30 14" fill="none"/>'
    elif arm=='both': g+='<path d="M-13 14 L-30 14 M13 14 L30 14" fill="none"/>'
    elif arm=='head': g+='<path d="M-13 12 L-18 -14 M13 12 L18 -14" fill="none"/>'
    else: g+='<path d="M-13 14 L-20 34 M13 14 L20 34" fill="none"/>'
    g+=f'<circle cx="0" cy="-8" r="13" fill="{k}"/>'
    g+=f'<path d="M-13 -10 Q0 -28 13 -10 Q6 -16 -13 -10Z" fill="{hair}"/>' if not long else f'<path d="M-14 4 Q-16 -26 0 -23 Q16 -26 14 4 Q12 -12 0 -16 Q-12 -12 -14 4Z" fill="{hair}"/>'
    return g+'</g>'
def face(x,y,mood,s=1):
    # small mouth overlay at head position (y = head centre)
    if mood=='happy': return f'<path d="M{x-5*s} {y+2*s} Q{x} {y+8*s} {x+5*s} {y+2*s}" fill="none" stroke="{INK}" stroke-width="2"/>'
    if mood=='sad': return f'<path d="M{x-5*s} {y+7*s} Q{x} {y+1*s} {x+5*s} {y+7*s}" fill="none" stroke="{INK}" stroke-width="2"/>'
    return f'<path d="M{x-4*s} {y+5*s} L{x+4*s} {y+5*s}" stroke="{INK}" stroke-width="2"/>'
def eyes(x,y,s=1): return f'<circle cx="{x-4*s}" cy="{y-3*s}" r="1.6" fill="{INK}"/><circle cx="{x+4*s}" cy="{y-3*s}" r="1.6" fill="{INK}"/>'
def who(x,y,mood='happy',s=1,**kw): return person(x,y,s=s,**kw)+eyes(x,y-8*s,s)+face(x,y-8*s,mood,s)
def sun(x,y): return f'<g stroke="#f5a524" stroke-width="3" stroke-linecap="round"><circle cx="{x}" cy="{y}" r="14" fill="#ffd166"/>'+''.join(f'<path d="M{x} {y} m{dx*20} {dy*20} l{dx*8} {dy*8}"/>' for dx,dy in [(1,0),(-1,0),(0,1),(0,-1),(.7,.7),(-.7,.7),(.7,-.7),(-.7,-.7)])+'</g>'
def cloud(x,y,c='#ffffff',s=1): return f'<g transform="translate({x} {y}) scale({s})" fill="{c}" stroke="{INK}" stroke-width="2"><path d="M-30 10 Q-34 -6 -18 -8 Q-12 -24 6 -18 Q22 -26 28 -8 Q42 -4 34 10 Z"/></g>'
def rain(x0,x1,y0,y1): return '<g stroke="#4f8df5" stroke-width="2.4" stroke-linecap="round">'+''.join(f'<path d="M{x} {y} l-4 10"/>' for x in range(x0,x1,22) for y in range(y0,y1,26))+'</g>'
def ground(c='#bfe8c6',y=176): return f'<rect x="0" y="{y}" width="{W}" height="{H-y}" rx="0" fill="{c}"/><rect x="0" y="{H-18}" width="{W}" height="18" rx="0" fill="{c}" />'
def tree(x,y): return f'<g stroke="{INK}" stroke-width="2"><rect x="{x-5}" y="{y}" width="10" height="34" fill="#a0703c"/><circle cx="{x}" cy="{y-10}" r="24" fill="#7cc98a"/></g>'
def basket(x,y): return f'<g stroke="{INK}" stroke-width="2" fill="#e9a35b"><path d="M{x-22} {y} h44 l-6 24 h-32z"/><path d="M{x-14} {y} q14 -22 28 0" fill="none"/></g>'
def blanket(x,y): return f'<path d="M{x-60} {y} h120 l10 16 h-140z" fill="#ff8fab" stroke="{INK}" stroke-width="2"/>'
def room(): return f'<rect x="0" y="0" width="{W}" height="{H}" rx="18" fill="#fff4e6"/><rect x="0" y="160" width="{W}" height="60" fill="#e8d5c4"/><rect x="210" y="30" width="70" height="56" rx="6" fill="#cfe6ff" stroke="{INK}" stroke-width="2"/><path d="M245 30 v56 M210 58 h70" stroke="{INK}" stroke-width="2"/>'
def dog(x,y,s=1,run=False): 
    l='M-12 10 l-8 12 M12 10 l8 12' if run else 'M-12 10 v14 M12 10 v14'
    return f'<g transform="translate({x} {y}) scale({s})" stroke="{INK}" stroke-width="2" stroke-linecap="round"><path d="{l}" fill="none"/><ellipse cx="0" cy="6" rx="20" ry="11" fill="#d9a066"/><circle cx="22" cy="-4" r="9" fill="#d9a066"/><path d="M18 -12 l-4 -8 l8 4" fill="#a8743c"/><circle cx="25" cy="-6" r="1.5" fill="{INK}"/><path d="M-20 2 q-10 -10 -6 -16" fill="none"/></g>'
def ball(x,y): return f'<circle cx="{x}" cy="{y}" r="7" fill="#ff6b6b" stroke="{INK}" stroke-width="2"/>'
def poster(x,y,txt): return f'<g stroke="{INK}" stroke-width="2"><rect x="{x}" y="{y}" width="64" height="76" rx="4" fill="#fff"/><text x="{x+32}" y="{y+18}" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="11" text-anchor="middle" fill="#e5484d" stroke="none">{txt}</text></g>'+dog(x+30,y+44,.7)
def oven(x,y,smoke=False):
    g=f'<g stroke="{INK}" stroke-width="2"><rect x="{x}" y="{y}" width="80" height="70" rx="6" fill="#c9ccd6"/><rect x="{x+10}" y="{y+18}" width="60" height="40" rx="4" fill="#3d3d4e"/><circle cx="{x+16}" cy="{y+9}" r="3" fill="#fff"/><circle cx="{x+30}" cy="{y+9}" r="3" fill="#fff"/></g>'
    if smoke: g+=''.join(f'<circle cx="{x+20+i*14}" cy="{y-10-i*10}" r="{10+i*2}" fill="#8a8a99" opacity=".75"/>' for i in range(4))
    return g
def cake(x,y,burnt=False,candles=False):
    c='#3a2a22' if burnt else '#ffb3c7'
    g=f'<g stroke="{INK}" stroke-width="2"><rect x="{x-24}" y="{y}" width="48" height="26" rx="4" fill="{c}"/><path d="M{x-24} {y+8} h48" stroke="{"#1d140f" if burnt else "#fff"}" stroke-width="4"/>'
    if candles: g+=''.join(f'<rect x="{x-12+i*10}" y="{y-12}" width="4" height="12" fill="#7c5cff"/><path d="M{x-10+i*10} {y-20} q3 4 0 7 q-3 -3 0 -7" fill="#ffd166"/>' for i in range(3))
    return g+'</g>'
def table(x,y,w=110): return f'<g stroke="{INK}" stroke-width="2"><rect x="{x}" y="{y}" width="{w}" height="10" rx="3" fill="#b07d4f"/><path d="M{x+10} {y+10} v40 M{x+w-10} {y+10} v40" /></g>'
def shop(x,y,label):
    return f'<g stroke="{INK}" stroke-width="2"><rect x="{x}" y="{y}" width="130" height="110" rx="6" fill="#fff"/><path d="M{x} {y+22} h130" /><rect x="{x}" y="{y}" width="130" height="22" rx="6" fill="#ff8fab"/><text x="{x+65}" y="{y+16}" font-family="Arial,Helvetica,sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#fff" stroke="none">{label}</text><rect x="{x+14}" y="{y+36}" width="50" height="40" rx="4" fill="#cfe6ff"/></g>'
def clock(x,y,h=8,m=0):
    import math
    ah=math.radians((h%12+m/60)*30-90); am=math.radians(m*6-90)
    return f'<g stroke="{INK}" stroke-width="2"><circle cx="{x}" cy="{y}" r="18" fill="#fff"/><path d="M{x} {y} l{10*math.cos(ah):.1f} {10*math.sin(ah):.1f} M{x} {y} l{14*math.cos(am):.1f} {14*math.sin(am):.1f}" stroke-linecap="round"/></g>'
def train(x,y): return f'<g stroke="{INK}" stroke-width="2"><rect x="{x}" y="{y}" width="150" height="56" rx="12" fill="#7c5cff"/>'+''.join(f'<rect x="{x+14+i*34}" y="{y+10}" width="24" height="20" rx="4" fill="#cfe6ff"/>' for i in range(4))+f'<circle cx="{x+30}" cy="{y+58}" r="8" fill="#3b2a6b"/><circle cx="{x+120}" cy="{y+58}" r="8" fill="#3b2a6b"/></g>'
def platform(): return f'<rect x="0" y="170" width="{W}" height="50" fill="#d8d3e8"/><path d="M0 170 h{W}" stroke="{INK}" stroke-width="2"/>'
def taxi(x,y): return f'<g stroke="{INK}" stroke-width="2"><path d="M{x} {y+30} v-14 q0 -6 6 -6 h18 l12 -16 h40 l14 16 h14 q6 0 6 6 v14z" fill="#ffd166"/><rect x="{x+40}" y="{y-14}" width="24" height="8" rx="2" fill="#fff"/><circle cx="{x+24}" cy="{y+32}" r="9" fill="#3b2a6b"/><circle cx="{x+86}" cy="{y+32}" r="9" fill="#3b2a6b"/></g>'
def bike(x,y,flat=False):
    r2='rx="16" ry="11"' if flat else 'rx="16" ry="16"'
    return f'<g stroke="{INK}" stroke-width="2.4" fill="none"><ellipse cx="{x-24}" cy="{y+(5 if flat else 0)}" rx="16" ry="16"/><ellipse cx="{x+28}" cy="{y+(5 if flat else 0)}" {r2}/><path d="M{x-24} {y} L{x} {y-22} L{x+20} {y-22} L{x+28} {y} M{x} {y-22} L{x+2} {y-30} M{x+20} {y-22} L{x+18} {y-32} h8"/></g>'
def school(x,y): return f'<g stroke="{INK}" stroke-width="2"><rect x="{x}" y="{y}" width="120" height="90" fill="#ffe8a3"/><path d="M{x-8} {y} L{x+60} {y-34} L{x+128} {y}z" fill="#ff8fab"/><rect x="{x+48}" y="{y+46}" width="24" height="44" fill="#b07d4f"/><text x="{x+60}" y="{y+30}" font-family="Arial,Helvetica,sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="{INK}" stroke="none">SCHOOL</text></g>'
def sea(): return f'<rect x="0" y="120" width="{W}" height="40" fill="#8ec5ff"/><path d="M0 120 q20 -10 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" fill="#8ec5ff" stroke="{INK}" stroke-width="2"/><rect x="0" y="160" width="{W}" height="60" fill="#ffe2a8"/>'
def hat(x,y): return f'<g stroke="{INK}" stroke-width="2"><ellipse cx="{x}" cy="{y}" rx="22" ry="6" fill="#ffd166"/><path d="M{x-12} {y} q12 -22 24 0" fill="#ffd166"/></g>'
def phone(x,y): return f'<rect x="{x}" y="{y}" width="12" height="20" rx="3" fill="#3b2a6b" stroke="{INK}" stroke-width="2"/>'
def arrow(x,y,dx): return f'<path d="M{x} {y} l{dx} 0" stroke="{INK}" stroke-width="2" stroke-dasharray="4 4"/>'

def food(x,y): return f'<g stroke="{INK}" stroke-width="2"><path d="M{x} {y} l16 -10 l16 10z" fill="#f3d27a"/><path d="M{x+36} {y} l16 -10 l16 10z" fill="#f3d27a"/><circle cx="{x+80}" cy="{y-6}" r="7" fill="#ff8a3d"/><circle cx="{x+94}" cy="{y-6}" r="7" fill="#ff8a3d"/></g>'
def motion(x,y): return f'<g stroke="{INK}" stroke-width="2" stroke-linecap="round"><path d="M{x} {y} h16 M{x+4} {y+10} h12 M{x} {y+20} h16"/></g>'
def bowl(x,y): return f'<g stroke="{INK}" stroke-width="2"><path d="M{x-20} {y} q20 26 40 0z" fill="#cfe6ff"/><path d="M{x+8} {y-2} l14 -20" /><ellipse cx="{x+42}" cy="{y+6}" rx="7" ry="9" fill="#fff8e1"/><ellipse cx="{x+56}" cy="{y+6}" rx="7" ry="9" fill="#fff8e1"/><rect x="{x-56}" y="{y-14}" width="22" height="24" rx="3" fill="#fff"/><text x="{x-45}" y="{y+2}" font-family="Arial,Helvetica,sans-serif" font-size="7" text-anchor="middle" fill="{INK}" stroke="none">FLOUR</text></g>'
def boxed(x,y): return f'<g stroke="{INK}" stroke-width="2"><rect x="{x}" y="{y}" width="40" height="28" rx="3" fill="#ff8fab"/><path d="M{x+20} {y} v28 M{x} {y+12} h40" stroke="#fff"/></g>'
def choc(x,y): return f'<g stroke="{INK}" stroke-width="2"><rect x="{x-26}" y="{y}" width="52" height="28" rx="4" fill="#8b5a3c"/><path d="M{x-26} {y+6} q13 8 26 0 t26 0" fill="none" stroke="#fff" stroke-width="3"/>'+''.join(f'<rect x="{x-14+i*10}" y="{y-12}" width="4" height="12" fill="#7c5cff"/><path d="M{x-12+i*10} {y-20} q3 4 0 7 q-3 -3 0 -7" fill="#ffd166"/>' for i in range(3))+'</g>'
def rails(): return f'<path d="M0 206 h{W} M0 214 h{W}" stroke="{INK}" stroke-width="2"/>'+''.join(f'<path d="M{x} 204 v12" stroke="{INK}" stroke-width="3"/>' for x in range(6,W,18))
def realtrain(x,y): 
    g=f'<g stroke="{INK}" stroke-width="2"><path d="M{x} {y+50} v-34 q0 -16 18 -16 h40 v50z" fill="#ff8fab"/><rect x="{x+10}" y="{y+8}" width="20" height="16" rx="3" fill="#cfe6ff"/>'
    for c in range(2):
        cx=x+62+c*86; g+=f'<rect x="{cx}" y="{y}" width="80" height="50" rx="6" fill="#7c5cff"/>'+''.join(f'<rect x="{cx+8+i*24}" y="{y+8}" width="16" height="16" rx="3" fill="#cfe6ff"/>' for i in range(3))
    g+=''.join(f'<circle cx="{x+14+i*38}" cy="{y+56}" r="7" fill="{INK}"/>' for i in range(6))
    return g+'</g>'
def station(x,y): return f'<g stroke="{INK}" stroke-width="2"><rect x="{x}" y="{y}" width="110" height="70" fill="#ffe8a3"/><rect x="{x+10}" y="{y-22}" width="90" height="20" rx="4" fill="#fff"/><text x="{x+55}" y="{y-8}" font-family="Arial,Helvetica,sans-serif" font-size="11" font-weight="700" text-anchor="middle" fill="{INK}" stroke="none">STATION</text><rect x="{x+40}" y="{y+26}" width="30" height="44" fill="#b07d4f"/></g>'
def bubble(x,y,txt): return f'<g stroke="{INK}" stroke-width="2"><rect x="{x}" y="{y}" width="{len(txt)*7+18}" height="26" rx="12" fill="#fff"/><path d="M{x+14} {y+26} l-6 10 l14 -10" fill="#fff"/><text x="{x+9}" y="{y+17}" font-family="Arial,Helvetica,sans-serif" font-size="12" font-weight="700" fill="{INK}" stroke="none">{txt}</text></g>'
def door(x,y): return f'<g stroke="{INK}" stroke-width="2"><rect x="{x}" y="{y}" width="70" height="120" fill="#fff4e6"/><rect x="{x+12}" y="{y+16}" width="46" height="104" fill="#b07d4f"/><circle cx="{x+50}" cy="{y+70}" r="3" fill="#ffd166"/></g>'
def wind(x,y): return f'<g stroke="{INK}" stroke-width="2" fill="none" stroke-linecap="round"><path d="M{x} {y} q20 -8 40 0 q10 4 4 10"/><path d="M{x+10} {y+16} q24 -8 48 0"/><path d="M{x-6} {y+32} q18 -6 36 0 q8 4 2 8"/></g>'

def save(name,i,title,body,bg='#f3efff'):
    open(f'{OUT}/{name}-{i}.svg','w').write(svg(title,body,bg))

# 1 rain picnic
save('rain-picnic',1,'A family puts sandwiches and fruit in a basket on a sunny morning',room()+sun(250,52)+table(60,140,140)+basket(178,116)+food(92,138)+who(70,100,shirt='#7c5cff',skin=1)+who(236,100,shirt='#ff8fab',skin=0,long=True,hair='#5a3a22')+who(288,118,shirt='#5cc8a0',skin=1,s=.75,arm='up'))
save('rain-picnic',2,'Dark clouds and rain in the park; the family runs home with the basket',ground('#a8d8b0',150)+cloud(90,40,'#9aa0b4')+cloud(210,34,'#9aa0b4',1.2)+rain(20,310,64,150)+tree(290,120)+motion(250,110)+who(80,110,'sad',shirt='#7c5cff',skin=1,legs='run',arm='forward')+basket(112,132)+who(160,110,'sad',shirt='#ff8fab',skin=0,long=True,hair='#5a3a22',legs='run',arm='head')+who(220,126,'sad',shirt='#5cc8a0',skin=1,s=.75,legs='run'),'#dfe3ee')
save('rain-picnic',3,'The family eats the picnic on the living room floor and laughs. It is still raining outside the window',room()+rain(220,280,34,84)+blanket(150,170)+basket(150,150)+who(80,120,shirt='#7c5cff',skin=1,legs='sit')+who(160,122,shirt='#5cc8a0',skin=1,s=.75,legs='sit',arm='up')+who(230,120,shirt='#ff8fab',skin=0,long=True,hair='#5a3a22',legs='sit'))
# 2 lost dog
save('lost-dog',1,'A girl walks her dog in the park; the dog runs after a ball',ground()+sun(280,40)+tree(40,120)+who(110,112,shirt='#ff8fab',skin=2,long=True,hair='#2b1d14',arm='forward')+dog(210,150,1,True)+ball(270,160))
save('lost-dog',2,'The girl is sad and puts a LOST DOG poster on a tree',ground()+f'<g stroke="{INK}" stroke-width="2"><rect x="186" y="40" width="28" height="140" fill="#a0703c"/><circle cx="200" cy="34" r="46" fill="#7cc98a"/></g>'+poster(168,82,'LOST DOG')+who(130,112,'sad',shirt='#ff8fab',skin=2,long=True,hair='#2b1d14',arm='forward'))
save('lost-dog',3,'At the front door, a neighbour brings the dog back on a lead and the girl is very happy',ground('#d8d3e8',176)+door(20,60)+who(120,112,shirt='#ff8fab',skin=2,long=True,hair='#2b1d14',arm='up')+who(260,110,shirt='#5cc8a0',skin=3,hair='#8a8a8a',arm='forward')+f'<path d="M290 124 Q260 150 222 150" stroke="{INK}" stroke-width="2" fill="none"/>'+dog(196,156,1))
# 3 burnt cake
save('burnt-cake',1,'A boy mixes flour and eggs in a bowl to make a birthday cake',room()+oven(220,90)+table(40,140,140)+bowl(120,124)+who(70,100,shirt='#7c5cff',skin=0,arm='forward'))
save('burnt-cake',2,'Smoke comes out of the oven door; the cake is black',room()+oven(200,96)+''.join(f'<circle cx="{204-i*14}" cy="{130-i*20}" r="{8+i*3}" fill="#8a8a99" opacity=".8"/>' for i in range(4))+table(30,140,140)+cake(100,114,True)+who(70,100,'sad',shirt='#7c5cff',skin=0,arm='head'))
save('burnt-cake',3,'The boy brings a new chocolate cake from the bakery and his friend Leila is happy',shop(10,40,'BAKERY')+who(196,96,shirt='#7c5cff',skin=0,arm='up')+who(278,96,shirt='#ffb36b',skin=3,long=True,hair='#2b1d14',arm='up')+table(160,140,150)+boxed(172,112)+choc(250,112))
# 4 missed train
save('missed-train',1,'A man runs to the station with a bag; the clock says eight o’clock',platform()+station(196,100)+clock(251,40,8,0)+who(110,100,shirt='#5cc8a0',skin=1,legs='run',arm='forward')+f'<rect x="132" y="104" width="22" height="18" rx="3" fill="#b07d4f" stroke="{INK}" stroke-width="2"/>')
save('missed-train',2,'The train leaves the station and the man is too late',f'<rect x="0" y="150" width="{W}" height="70" fill="#d8d3e8"/>'+rails()+f'<rect x="12" y="40" width="90" height="20" rx="4" fill="#fff" stroke="{INK}" stroke-width="2"/><text x="57" y="54" font-family="Arial,Helvetica,sans-serif" font-size="11" font-weight="700" text-anchor="middle" fill="{INK}">STATION</text>'+realtrain(80,140)+motion(300,160)+who(40,104,'sad',shirt='#5cc8a0',skin=1,arm='head'))
save('missed-train',3,'The man arrives by taxi and shakes hands with his friend in the city',ground('#d8d3e8',176)+taxi(20,150)+f'<text x="72" y="143" font-family="Arial,Helvetica,sans-serif" font-size="7" font-weight="700" text-anchor="middle" fill="{INK}">TAXI</text>'+who(200,112,shirt='#5cc8a0',skin=1,arm='forward')+who(262,112,shirt='#ffb36b',skin=3,arm='both'))
# 5 flat tyre
save('flat-tyre',1,'A girl rides her bike to school at eight o’clock in the morning',ground('#d8d3e8',176)+sun(280,40)+clock(40,40,8,0)+bike(140,160)+who(140,92,shirt='#ffb36b',skin=3,long=True,hair='#2b1d14',legs='sit',arm='forward'))
save('flat-tyre',2,'The back tyre is flat and the girl pushes her bike',ground('#d8d3e8',176)+bike(170,160,True)+f'<path d="M190 176 h28" stroke="{INK}" stroke-width="4"/><text x="214" y="146" font-family="Arial,Helvetica,sans-serif" font-size="12" font-weight="700" fill="#e5484d">psst!</text>'+who(112,112,'sad',shirt='#ffb36b',skin=3,long=True,hair='#2b1d14',arm='both')+clock(280,40,8,15))
save('flat-tyre',3,'The girl arrives late at school at half past eight; the teacher smiles and says “Don’t worry!”',ground('#d8d3e8',176)+school(186,84)+clock(210,150,8,30)+bubble(150,30,'Don’t worry!')+who(60,112,shirt='#ffb36b',skin=3,long=True,hair='#2b1d14')+who(140,112,shirt='#7c5cff',skin=1,hair='#8a8a8a',arm='forward'))
# 6 beach hat
save('beach-hat',1,'Two friends take a photo on the beach on a windy day; the girl wears a sun hat',sea()+sun(280,34)+wind(10,40)+who(120,126,shirt='#ff8fab',skin=0,long=True,hair='#5a3a22',arm='forward')+hat(120,108)+phone(146,130)+who(190,126,shirt='#5cc8a0',skin=2))
save('beach-hat',2,'The wind takes the hat into the sea',sea()+f'<path d="M30 60 q30 -10 60 0 M40 80 q30 -10 60 0" stroke="{INK}" stroke-width="2" fill="none"/>'+hat(230,112)+who(120,126,'sad',shirt='#ff8fab',skin=0,long=True,hair='#5a3a22',arm='forward')+who(170,126,'sad',shirt='#5cc8a0',skin=2,arm='head'))
save('beach-hat',3,'A boy comes out of the sea holding the hat up, and the friends are happy',sea()+who(90,126,shirt='#ff8fab',skin=0,long=True,hair='#5a3a22',arm='up')+who(140,126,shirt='#5cc8a0',skin=2,arm='up')+who(240,138,shirt='#ffd166',skin=1,s=.8,arm='up')+hat(258,92)+f'<path d="M200 152 q20 -8 40 0 t40 0" stroke="{INK}" stroke-width="2" fill="none"/>')
print('ok',len(os.listdir(OUT)))
