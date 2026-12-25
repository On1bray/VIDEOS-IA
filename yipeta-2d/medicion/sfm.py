import pycolmap,os,sys
from PIL import Image,ImageDraw
m=Image.new('L',(720,1280),255); ImageDraw.Draw(m).rectangle((365,108,700,236),fill=0)
for f in os.listdir('im'): m.save('mk/'+f+'.png')
if os.path.exists('db.db'): os.remove('db.db')
eo=pycolmap.FeatureExtractionOptions(); eo.sift.max_num_features=3500; 
ro=pycolmap.ImageReaderOptions(); ro.mask_path='mk'; ro.camera_model='SIMPLE_RADIAL'
pycolmap.extract_features('db.db','im',camera_mode=pycolmap.CameraMode.SINGLE,reader_options=ro,extraction_options=eo)
print('ext',flush=True)
po=pycolmap.SequentialPairingOptions(); po.overlap=12; po.quadratic_overlap=True; po.loop_detection=False
pycolmap.match_sequential('db.db',pairing_options=po)
print('match',flush=True)
os.makedirs('sp',exist_ok=True)
r=pycolmap.incremental_mapping('db.db','im','sp')
for k,x in r.items(): print(k,x.summary()); ids=sorted(i.name for i in x.images.values() if i.has_pose); print(ids[0],ids[-1],len(ids))
