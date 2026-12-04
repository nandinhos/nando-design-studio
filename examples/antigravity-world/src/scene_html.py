# Markup every scene needs. stage.js reads it: one [data-beat] button per camera view of the scene.
from html import escape as e
def opening(id,svg,h,lead,group,beats,tag='h2',cls='display',stage='<canvas aria-hidden="true"></canvas>',pause_label='Pausar movimento'):
    bt=''.join(f'<button type="button" data-beat="{e(t)}" aria-pressed="{"true" if i==0 else "false"}">{e(b)}</button>' for i,(b,t) in enumerate(beats))
    big=' data-display' if cls=='display' else ''
    return f'''  <div class="opening">
    <svg class="still" viewBox="0 0 600 260" aria-hidden="true">{svg}</svg>
    {stage}
    <div class="copy">
      <{tag} class="{cls}"{big} id="{id}-t">{e(h)}</{tag}>
      <p class="lead">{e(lead)}</p>
    </div>
    <div class="panel">
      <div class="beats" role="group" aria-label="{e(group)}">{bt}</div>
      <p class="note" data-note aria-live="polite">{e(beats[0][1])}</p>
      <button type="button" class="pause" data-pause aria-pressed="false" hidden>{e(pause_label)}</button>
    </div>
  </div>'''
