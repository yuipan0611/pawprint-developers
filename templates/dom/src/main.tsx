import {definePlugin} from '@pawprint/plugin-sdk';
const root=document.getElementById('root')!;
definePlugin({
  async activate(ctx){
    const title=document.createElement('h2');
    const status=document.createElement('p');
    root.style.cssText='padding:18px;color:#294c40;font:15px system-ui';
    title.textContent='Hello, Pawprint';
    root.append(title,status);
    const update=async()=>{
      if(!ctx.has('workspace.active')){status.textContent='Panel ready';return;}
      // An unhandled rejection stops the panel, so a failed call only changes the text.
      try{status.textContent=(await ctx.workspace()).name;}
      catch{status.textContent='Workspace name is unavailable';}
    };
    ctx.onWorkspaceChanged(update);
    ctx.onCommand('hello',()=>{status.textContent='Hello from a command';});
    await update();
  },
  deactivate(){root.replaceChildren();}
});
