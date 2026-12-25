import pycolmap,os,sys,subprocess
from PIL import Image,ImageDraw
n,a,b,fps=sys.argv[1:5]; d='x'+n; os.makedirs(d+'/im',exist_ok=True);os.makedirs(d+'/mk',exist_ok=True);os.makedirs(d+'/sp',exist_ok=True)
subprocess.run(['ffmpeg','-v','error','-y','-ss',a,'-to',b,'-i','v.mp4','-vf','fps='+fps,'-q:v','2',d+'/im/%04d.jpg'],check=True)
m=Image.new('L',(720,1280),255); ImageDraw.Draw(m).rectangle((365,108,700,236),fill=0)
for f in os.listdir(d+'/im'): m.save(d+'/mk/'+f+'.png')
eo=pycolmap.FeatureExtractionOptions(); eo.sift.max_num_features=5000; eo.sift.peak_threshold=.0025; eo.num_threads=2
ro=pycolmap.ImageReaderOptions(); ro.mask_path=d+'/mk'; ro.camera_model='SIMPLE_RADIAL'; ro.camera_params='1066,360,640,0.017'
db=d+'/db.db'
if os.path.exists(db): os.remove(db)
pycolmap.extract_features(db,d+'/im',camera_mode=pycolmap.CameraMode.SINGLE,reader_options=ro,extraction_options=eo)
po=pycolmap.SequentialPairingOptions(); po.overlap=14; po.quadratic_overlap=True; po.loop_detection=False
pycolmap.match_sequential(db,pairing_options=po)
o=pycolmap.IncrementalPipelineOptions(); o.ba_refine_focal_length=False; o.ba_refine_extra_params=False; o.mapper.abs_pose_min_num_inliers=15; o.mapper.init_min_tri_angle=6; o.min_model_size=6
r=pycolmap.incremental_mapping(db,d+'/im',d+'/sp',options=o)
for k,x in r.items(): ids=sorted(i.name[:4] for i in x.images.values() if i.has_pose); print('MODELO',k,ids[0],ids[-1],len(ids))
