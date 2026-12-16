import {definePlugin} from '@pawprint/plugin-sdk/base';
const root=document.getElementById('root')!;
import {createRoot} from 'react-dom/client';
const view=createRoot(root);
definePlugin({
  activate(ctx){
    const draw=(text:string)=>view.render(<main style={{padding:18,fontFamily:'system-ui'}}>
      <h2>Hello, React</h2><p>{text}</p></main>);
    ctx.onCommand('hello',()=>draw('Hello from a command'));
    draw('Panel ready');
  },
  deactivate(){view.unmount();}
});
