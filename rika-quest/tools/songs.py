# 新しい曲（すべて オリジナル）。1小節＝8つ（8分音符）×8小節
import json,re
S={
 'forest':dict(bpm=108,wave='triangle',drum=0,q='MmMMMmMM',bass='G2 E2 C3 D3 G2 E2 C3 G2',bars=[
  'B4 D5 G5 - D5 B4 D5 -','E5 G5 B5 - G5 E5 G5 -','E5 G5 C6 B5 A5 G5 E5 G5','F#5 A5 D5 - F#5 - A5 -',
  'B5 - G5 B5 D6 - B5 G5','G5 - E5 G5 B5 - G5 E5','C5 E5 G5 E5 D5 F#5 A5 F#5','G5 - D5 - G4 - - -']),
 'cave':dict(bpm=84,wave='square',drum=0,hold=1,q='mmMMmmMm',arp=2,av=.018,bass='A2 A2 F2 E2 A2 D2 E2 A2',bars=[
  'A4 - E5 - D#5 - E5 -','C5 - A4 - - - E4 -','F4 - C5 - B4 - C5 -','G#4 - E4 - - - B4 -',
  'A4 - E5 - A5 - G5 E5','F5 - D5 - A4 - D5 -','E5 - G#4 - B4 - E4 -','A4 - - - - - - -']),
 'night':dict(bpm=76,wave='triangle',drum=0,hold=1,q='MmMMMmMM',arp=2,aw='triangle',av=.05,bass='D3 B2 G2 A2 D3 F#2 G2 D3',bars=[
  'F#5 - A5 - D6 - A5 -','F#5 - D5 - B4 - D5 -','G5 - B5 - D6 - B5 -','A5 - E5 - C#5 - E5 -',
  'F#5 A5 D6 - C#6 - A5 -','F#5 - C#5 - A4 - C#5 -','B4 D5 G5 - A5 - C#6 -','D6 - - - A5 - - -']),
 'sea':dict(bpm=138,wave='square',drum=1,q='mmMMmMmm',bass='E2 E2 C3 D3 E2 G2 A2 E2',bars=[
  'E5 - B4 E5 G5 - F#5 E5','B4 - E5 - - - B4 -','C5 - G4 C5 E5 - D5 C5','D5 - A4 D5 F#5 - - -',
  'G5 - E5 G5 B5 - A5 G5','D5 - G5 - B5 - D6 -','C6 B5 A5 E5 B5 A5 F#5 D#5','E5 - - - E5 - B4 -']),
 'lab':dict(bpm=112,wave='square',drum=0,len=.9,q='mmMMmmMm',bass='C3 C3 G#2 G2 C3 F2 G2 C3',bars=[
  'C5 D#5 G5 - D#5 - C5 -','G4 - C5 D#5 D5 - B4 -','G#4 C5 D#5 - C5 - G#4 -','G4 B4 D5 - F5 - D5 -',
  'C5 D#5 G5 C6 A#5 - G5 -','F5 G#5 C6 - G#5 - F5 -','G5 - F5 D5 B4 - D5 -','C5 - - G4 C5 - - -']),
 'story':dict(bpm=88,wave='triangle',drum=0,hold=1,q='MmMMMmMM',aw='triangle',av=.045,bass='F2 D3 A#2 C3 F2 A2 A#2 F2',bars=[
  'A4 - C5 F5 - E5 F5 -','A5 - F5 D5 - - F5 -','D5 - F5 A#5 - A5 G5 -','G5 - E5 C5 - - E5 -',
  'F5 - A5 C6 - A#5 A5 -','C6 - A5 E5 - - C5 -','D5 F5 A#5 - G5 E5 C5 -','F5 - - - C5 - - -']),
 'down':dict(bpm=66,wave='triangle',drum=0,hold=1,bass='D2 A#2 G2 A2 D2 A#2 A2 D2',bars=[
  'A4 - D5 - F5 - E5 -','D5 - - - A#4 - - -','G4 - A#4 - D5 - C5 -','A4 - - - C#5 - E5 -',
  'F5 - E5 - D5 - A4 -','A#4 - D5 - F5 - - -','E5 - C#5 - A4 - - -','D5 - - - - - - -']),
}
out=[]
for k,s in S.items():
    lead=' '.join(s['bars']).split(' ');assert len(lead)==64,(k,len(lead))
    assert all(re.fullmatch(r'-|[A-G]#?\d',x) for x in lead),k
    bass=s['bass'].split();assert len(bass)==8
    if 'q' in s:assert len(s['q'])==8
    ex=''.join(f",{a}:{json.dumps(s[a])}" for a in('hold','q','arp','aw','av','len') if a in s)
    out.append(f" {k}:{{bpm:{s['bpm']},wave:'{s['wave']}',drum:{s['drum']}{ex},lead:'{' '.join(lead)}'.split(' '),bass:'{s['bass']}'.split(' ')}},")
open('out/songs.js','w').write('\n'.join(out)+'\n')
print(open('out/songs.js').read()[:200])
# ジングルの 長さ たしかめ
def L(s):return sum(int(x.split(':')[1]) if ':' in x else 1 for x in s.split())
J={'win':['G4 C5 E5 G5:2 E5 G5:4 A5 A5 A5 B5:2 B5 C6:6','E4 G4 C5 E5:2 C5 E5:4 F5 F5 F5 G5:2 G5 G5:6','C3:4 C3:2 C3:4 F3:3 G3:3 C3:6'],
 'lvup':['C5 E5 G5 C6 E6:2 D6 E6:5','E4 G4 C5 E5 G5:2 F5 G5:5','C3:4 G3:3 C3:5'],
 'inn':['E5:2 G5:2 C6:3 B5 A5:2 G5:2 C6:6','C4:4 E4:4 F4:4 C4:6'],
 'job':['G4 B4 D5 G5 B5 D6:2 G6:5','B3 D4 G4 B4 D5 G5:2 B5:5','G2:4 D3:3 G2:5'],
 'wipe':['D5:2 C5:2 A#4:2 A4:2 G4:2 F4:2 E4:2 D4:6','D3:8 A2:6 D2:6']}
for k,v in J.items():print(k,[L(x) for x in v])
