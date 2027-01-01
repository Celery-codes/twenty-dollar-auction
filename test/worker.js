import w,{Room,Pics as P,Limit} from '../src/worker.js';
import {PROMPTS} from '../src/prompts.js';
const PNG='/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AVN//2Q==';
let n=0;
class Pics extends P{constructor(c,e){super(c,{...e,LIMIT:e.LIMIT,AI:{async run(m,o){n++;console.log('AI',n,m,o.prompt||(await new Response(o.multipart.body,{headers:{'content-type':o.multipart.contentType}}).formData()).get('prompt'));await new Promise(r=>setTimeout(r,500));if(e.QUOTA)throw Error('4006: you have used up your daily free allocation of 10,000 neurons');return{image:PNG}}}})}}
export{Room,Pics,Limit};
export default{fetch(r,e){return new URL(r.url).pathname=='/api/check'?Response.json(PROMPTS.map(p=>p.items.length)):w.fetch(r,e)}};
