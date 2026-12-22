import json,base64,os
H=os.path.dirname(os.path.abspath(__file__))
def genie_data():
    return json.dumps({'j':json.load(open(os.path.join(H,'genie3d.json'))),'b':base64.b64encode(open(os.path.join(H,'genie3d.bin'),'rb').read()).decode()})
