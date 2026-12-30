// Converts a trusted daily backup to SQL for a NEW, EMPTY database only.
import fs from 'node:fs'
if(!process.argv[2])throw Error('Usage: node restore.mjs private-backup.json')
const backup=JSON.parse(fs.readFileSync(process.argv[2],'utf8'))
const out=[]
for(const [table,keys] of Object.entries({records:['id','kind','body','updated'],users:['email','id','hash'],visits:['day','n'],audit:['at','action','ref']})){
 for(const row of backup[table]){
 const vals=keys.map(k=>row[k]==null?'NULL':"'"+String(row[k]).replaceAll("'","''")+"'")
 out.push('INSERT INTO '+table+' ('+keys.join()+') VALUES ('+vals.join()+');')
 }
}
fs.writeFileSync('restore-private.sql',out.join('\n'),{flag:'wx',mode:0o600})
