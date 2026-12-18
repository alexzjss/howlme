"""Original pixel assets. Run with Pillow to rebuild."""
from PIL import Image,ImageDraw
from random import seed,randint as R,choice as C
import math
seed(17)
def start(w,h,color=None):
 global im,d
 im=Image.new('RGBA',(w,h),color)
 d=ImageDraw.Draw(im)
def b(x,y,w,h,c):d.rectangle((x,y,x+w-1,y+h-1),'#'+c)
def e(x,y,w,h,c):d.ellipse((x-w,y-h,x+w,y+h),'#'+c)
def p(points,c):d.polygon(points,'#'+c)
def save(name):im.save('public/'+name+'.png')
ink='492f35'
wood='995236'
light='ffc777'
def flower(x,y,c):
 b(x,y,1,4,'458343')
 b(x-2,y+2,2,1,'408044')
 b(x-1,y-1,3,3,c)
 b(x,y,1,1,'ffb034')
def bush(x,y,r,pal):
 for i,c in enumerate(pal):
  for j in range(28):
   a=j*.23
   s=R(3,6)
   e(x+round(math.cos(a)*r*.72)-i,y+round(math.sin(a)*r*.5)-i*3,s,s-1,c)
  e(x-i,y-i*3,r-2,int(r*.64),c)
 for j in range(r*3):
  X=x+R(-r,r-4)
  Y=y+R(-int(r*.6),int(r*.4))-9
  c=C([pal[-2],pal[-1],'d0e862'])
  b(X,Y,3,2,c)
  b(X+2,Y-1,2,1,c)
green=['215355','27705a','449451','78bc46','a8d84e']
start(960,600,'#95ce59')
for i in range(5800):
 x,y=R(0,959),R(0,599)
 e(x,y,R(2,13),R(1,6),C(['a1d657','88c754','9ed55a','8ccc53']))
for i in range(21000):
 x,y=R(0,959),R(0,599)
 c=C(['71b84b','c8e967','b7e358','63ad4c'])
 b(x,y,R(1,3),1,c)
 if i%4==0:
  b(x-1,y-2,1,2,c)
  b(x+2,y-1,1,1,c)
 if i%31==0:flower(x,y,C(['fff9d8','ffe658','ff9877']))
for w,h,c in [(20,15,'c6d458'),(17,13,'e9b86a'),(15,11,'ffda88')]:
 for x in range(960):
  y=340+round(10*math.sin((x-480)/58))
  e(x,y,w,h,c)
  if x>=268:e(410+round(9*math.sin(x/44)),x,w,h,c)
for i in range(5900):
 x,y=R(0,959),R(0,599)
 if im.getpixel((x,y))[:3]==(255,218,136):b(x,y,R(1,4),2,C(['f6c477','fff0ae','dda566']))
for y in range(600):
 x=662+round(10*math.sin((y-340)/41))
 for w,c in [(38,'679743'),(35,'805137'),(33,'bc7741'),(30,'ffe3a1'),(28,'94f3db'),(25,'45daca'),(21,'28bcd0'),(15,'30b2d1')]:
  b(x-w-R(0,1),y,w*2,1,c)
 for i in range(2):b(x+R(-24,21),y,R(1,6),1,C(['66e4df','32c7cd','9cefea']))
 if y%8==0:
  for side in [-1,1]:
   X=x+side*R(32,39)
   e(X,y,5,4,'545c54');e(X,y-2,4,3,'929983');b(X-2,y-4,4,1,'c9c5a1')
for i in range(13):
 x=616+i*7
 b(x,326,7,34,ink);b(x,327,6,31,'ab5837');b(x,328,5,27,'e9994a');b(x,328,1,26,light)
for y in [320,351]:
 b(616,y,92,4,ink);b(616,y,92,2,light)
 for x in range(616,709,22):
  b(x,y-5,6,14,ink);b(x+1,y-4,4,12,wood);b(x,y-5,6,4,light)
for x in range(519,608,9):
 b(x,218,6,20,wood);b(x,218,4,18,'eda358');b(x,218,5,2,light)
for y in [223,231]:
 b(516,y,98,4,wood);b(516,y,98,2,light)
for i in range(8):
 x,y=529+i%4*21,252+i//4*19
 e(x,y,11,10,'985537');e(x,y-2,11,9,'c57b42')
 for j in range(16):b(x+R(-8,7),y+R(-8,4),2,1,C([wood,'e99a52']))
for x,y in [(339,260),(345,272),(446,260),(464,254),(515,232),(606,238),(324,378),(337,388),(519,416),(562,401),(585,397),(615,299),(255,298),(285,295),(257,381)]:
 bush(x,y,14,green)
 for j in range(12):flower(x+R(-10,10),y+R(-13,1),C(['ff7569','fffce6','ffafbc']))
save('land')
sprites=[]
def sprite(name):
 sprites.append((name,im))
for i in range(3):
 start(80,96)
 b(34,43,12,50,ink);b(36,51,8,41,wood);b(36,68,2,21,'cd7943')
 p([(29,93),(37,76),(51,94)],wood)
 pal=[green,['174957','23645b','238261','3ea756','78cb55'],['205657','247860','439d48','86bf38','c5df49']][i]
 for x,y,r in [(40,61,28),(21,55,17),(58,53,17),(36,44,21),(52,33,18),(25,34,16),(39,24,16)]:bush(x,y,r,pal)
 for j in range(90):
  x,y=R(3,75),R(3,70)
  if im.getpixel((x,y))[3] and im.getpixel((x,y))[1]>115:
   c=C(['cff061','9cd947','e3f679']) if i!=1 else '69d475'
   b(x,y,3,1,c);b(x+2,y-1,2,1,c)
   if j%7==0 and i==2:e(x,y,2,2,'f25a30');b(x,y-1,1,1,'ffeba4')
 b(38,78,2,11,'633732');b(42,76,1,9,'e7924a')
 sprite('tree'+str(i))
start(128,112)
b(14,47,100,63,ink);b(17,50,94,57,'bc7040')
for y in range(60,104,6):
 b(17,y,94,5,'efa659');b(17,y,94,1,'ffcd7b')
for x in [17,46,78,106]:b(x,60,5,47,wood)
def window(x,y):
 b(x,y,20,24,ink);b(x+2,y+2,16,20,'ff9b32');b(x+3,y+4,14,14,'ffe68b')
 b(x+9,y,2,22,wood);b(x,y+11,20,2,wood);b(x-2,y+22,24,4,wood)
 for j in range(7):flower(x+j*3,y+20,C(['fb5261','fff7c5']))
for x in [24,85]:window(x,72)
b(92,6,14,28,ink);b(94,7,10,26,'bb5740');b(89,4,20,6,ink);b(90,4,18,4,'e69b67')
p([(2,65),(21,14),(105,14),(126,65),(125,71),(3,71)],ink)
for row in range(8):
 y=15+row*6
 for x in range(23-row*2,105+row*2,8):
  b(x,y,8,8,'88333a');b(x,y,7,6,C(['c83e31','e44c2e','d93d32']));b(x,y,6,2,'ff8650')
b(5,64,118,3,'fa8641')
p([(32,65),(63,29),(96,65)],ink)
p([(38,65),(63,35),(90,65)],'ffce81')
for i in range(29):
 for x in [34+i,92-i]:
  b(x,62-i,4,7,wood);b(x,61-i,4,3,'ff9953')
e(64,55,8,8,ink);e(64,55,6,6,'ffeb89');b(63,48,2,14,wood);b(57,54,14,2,wood)
b(51,70,25,39,ink);e(63,77,12,12,ink);e(63,78,10,10,'419486')
for x in range(53,75,4):b(x,77,3,30,'38827a')
b(57,74,13,11,ink);b(58,75,11,9,'ffe27d');b(69,92,3,3,light)
b(48,106,32,5,wood);b(48,106,32,2,'ffd182')
sprite('home')
for i in [1,2]:
 alt=im.copy()
 for y in range(15,64):
  for x in range(128):
   r,g,v,a=alt.getpixel((x,y))
   if r>g*1.75 and r>120:alt.putpixel((x,y),[(g,r-20,r-28,a),(r-25,g+15,r-40,a)][i-1])
 sprites.append(('home'+str(i),alt))
start(32,40)
for x in [9,18]:b(x,32,6,7,ink);b(x,34,5,3,wood)
b(7,22,18,13,ink);b(9,23,14,10,'287b78');b(10,26,12,3,'ffc447')
for x in [5,23]:b(x,25,4,7,ink);b(x+1,26,2,5,'ffb67c')
e(15,16,12,11,ink);e(15,18,10,8,'ffcc91')
for x in [10,19]:b(x,18,2,4,ink);b(x-2,22,4,1,'ed8965')
for x in [5,22]:b(x,12,4,8,wood)
e(15,11,11,10,ink);e(15,11,10,9,'e65833');e(13,9,7,6,'ff8843')
b(1,11,30,6,ink);b(2,12,28,3,'ffc347');b(4,12,21,1,'fff097')
b(19,3,5,3,'91ca42');b(17,1,2,5,'327c41')
e(15,20,9,5,'ffca89')
b(6,16,19,2,'ae5232')
for x in [10,19]:
 b(x,18,2,4,ink)
 b(x-1,22,4,1,'ec8665')
b(14,23,3,1,'9b5241')
sprite('hero')
start(24,24)
e(18,14,5,5,ink);e(19,13,4,4,'fff6cf')
e(11,16,8,7,ink);e(11,16,7,5,'c6bbb3')
for x in [2,13]:
 p([(x,10),(x+1,0),(x+8,9)],ink);b(x+2,4,3,5,'a68c85')
e(10,11,9,7,ink);e(10,11,8,6,'b1a2a1');e(10,13,7,4,'fff2ce')
for x in [6,14]:b(x,10,1,3,ink)
b(9,13,3,2,ink);b(6,18,10,2,'ee5336')
sprite('wolf')
for i in range(4):
 start(20,24)
 b(9,17-i*3,2,6+i*3,'2c783e')
 for j in range(i+1):
  e(6,19-j*3,4,2,'439339');e(13,17-j*3,4,2,'81bd29')
 if i>1:e(10,8,5,5,'ffdd50')
 if i==3:e(10,7,7,6,'ff6742');e(8,6,4,3,'ffb73e')
 sprite('plant'+str(i))
for name in ['book','list','leaf','timer','hammer','music','gear','sun','play','pause','moon','heart','rain','homeIcon','bag']:
 start(24,24)
 if name=='book':
  b(3,3,18,19,ink);b(5,16,14,4,'fff1be');b(4,2,17,16,ink);b(5,3,15,13,'c75b3b');b(6,3,2,13,'ffac5a');b(11,6,6,4,'ffe195');b(15,16,2,6,'55ad91')
 if name=='list':
  b(4,3,16,20,ink);b(5,4,14,18,'ce8244');b(6,5,12,15,'fff2bd');b(8,1,8,5,ink);b(9,2,6,3,light)
  for y in [8,12,16]:b(8,y,2,2,'599d61');b(12,y,4,1,wood)
 if name=='leaf':
  b(11,8,2,13,ink)
  for x,y in [(6,11),(17,7)]:e(x,y,5,4,ink);e(x,y,4,3,'74b93d');b(x-2,y-2,4,2,'cbe557')
  b(5,17,14,5,ink);b(6,18,12,3,'c1713d')
 if name=='timer':
  e(12,14,10,9,ink);e(12,14,9,8,'ea5440');e(12,14,6,6,'ffebad');b(11,9,2,6,ink);b(12,14,4,1,ink);b(8,3,9,3,'408148');b(12,1,2,4,'76ad43')
 if name=='hammer':
  p([(2,18),(15,5),(19,9),(6,22)],ink);p([(4,18),(15,7),(17,9),(6,20)],'ea8b3e')
  p([(7,5),(12,0),(23,11),(18,16)],ink);p([(9,5),(12,2),(21,11),(18,14)],'a1aaba');b(11,4,3,2,'ffffff')
 if name=='music':
  for x,y in [(6,18),(17,15)]:e(x,y,5,4,ink);e(x,y,4,3,'409a9e');b(x+3,y-13,2,14,ink)
  p([(9,5),(21,1),(21,6),(9,10)],ink)
 if name=='gear':
  for a in range(8):b(10+round(math.cos(a*.785)*9),10+round(math.sin(a*.785)*9),5,5,ink)
  e(12,12,9,9,ink);e(12,12,7,7,'bd9274');e(12,12,4,4,ink);e(12,12,2,2,'fff3cc')
 if name=='sun':
  for a in range(8):b(11+round(math.cos(a*.785)*10),11+round(math.sin(a*.785)*10),3,3,'ec8125')
  e(12,12,7,7,'dd6523');e(12,12,6,6,'ffbf29');e(11,10,4,3,'ffe85c')
 if name=='moon':e(12,12,10,10,'f8ad39');e(16,8,9,9,'ffedc3')
 if name=='play':p([(6,3),(20,12),(6,21)],ink)
 if name=='pause':b(5,4,5,16,ink);b(14,4,5,16,ink)
 if name=='heart':
  for x in [7,16]:e(x,9,6,6,'df4854')
  p([(1,10),(22,10),(12,21)],'df4854');b(5,6,3,2,'fff1bc')
 if name=='rain':
  for x in [5,11,17]:b(x,14,2,7,'2d95b5')
  e(12,8,7,6,'7ca4c7');e(12,11,11,5,'98c5d7')
 if name=='homeIcon':
  b(4,10,16,12,ink);b(5,11,14,10,light);b(10,14,5,8,wood);p([(0,11),(12,0),(23,11)],ink);p([(3,10),(12,2),(20,10)],'e96135')
 if name=='bag':e(12,14,9,8,wood)
 sprite(name)
 if name=='homeIcon':
  save('icon')
  for size in [192,512]:
   tile=Image.new('RGBA',(32,32),'#ffedc3');tile.alpha_composite(im,(4,4));tile.resize((size,size),0).save('public/icon'+str(size)+'.png')
for name in ['bench','lamp','flowers','fence','desk','radio','mail','clock','flag']:
 start(36,40)
 if name in ['bench','fence']:
  for x in [4,26]:b(x,19,5,21,ink);b(x+1,19,3,19,'db8541')
  for y in [21,27,32]:b(1,y,34,5,ink);b(2,y,32,3,'e79548');b(2,y,32,1,light)
 if name=='lamp':
  b(15,3,5,37,ink);b(16,4,2,35,wood);b(10,6,15,16,ink);b(12,7,11,12,'ffab45');b(14,10,7,8,'fff798');p([(6,7),(17,0),(28,7)],ink)
 if name=='flowers':
  for j in range(34):flower(R(3,33),R(24,34),C(['ffe560','ff9966','ff5582','fffefe']))
 if name in ['desk','radio','mail','clock','flag']:
  for x in [7,25]:b(x,21,4,19,ink);b(x,22,2,17,wood)
  b(1,16,34,15,ink);b(2,17,32,12,'b96b36');b(2,17,32,8,light)
  im.alpha_composite(dict(sprites)[dict(desk='book',radio='music',mail='list',clock='timer',flag='leaf')[name]],(6,1))
 sprite(name)
import json
start(1024,512)
atlas={}
x=y=row=0
for name,tile in sprites:
 w,h=tile.size
 if x+w>1024:x=0;y+=row+2;row=0
 im.alpha_composite(tile,(x,y));atlas[name]=[x,y,w,h]
 x+=w+2;row=max(row,h)
save('atlas')
json.dump(atlas,open('src/atlas.json','w'))
