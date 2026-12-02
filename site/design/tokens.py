# Single source for the "Prova" system tokens.
NEUTRAL = {"0":"#FFFFFF","50":"#F6F8F8","100":"#EDF0F0","200":"#DCE1E3","300":"#BFC8CC","400":"#8C989F",
           "500":"#6B777E","600":"#56616A","700":"#3C454C","800":"#262D32","900":"#15191C","1000":"#0B0E10"}
RED = {"100":"#FBE4E1","300":"#F08A80","500":"#D62718","700":"#B81F12","900":"#6E1209"}
CYAN = {"300":"#6FCBE3","500":"#0093B8","700":"#00708C"}
# role: (light, dark, usage)
ROLES = [
 ("color-bg","#EDF0F0","#0E1214","Page background: proof paper (light) / proof under a desk lamp (dark)."),
 ("color-surface","#E3E7E8","#151A1D","Secondary surface: sections, code blocks, sidebars."),
 ("color-surface-raised","#FFFFFF","#1C2226","The sheet: cards, inputs, popovers sit on it."),
 ("color-border","#7A868D","#6B777E","Input borders and strong dividers (≥ 3:1 on bg and sheet)."),
 ("color-hairline","#C3CBCF","#2E373C","Decorative 1px rules between groups (not for controls)."),
 ("color-text","#15191C","#E8EDEF","Primary text, ink."),
 ("color-text-muted","#56616A","#A2AEB5","Secondary text (≥ 4.5:1 on bg, surface and sheet)."),
 ("color-accent","#15191C","#E8EDEF","Primary actions: ink buttons. Red is reserved for marks."),
 ("color-accent-hover","#2E363C","#FFFFFF","Hover on primary actions."),
 ("color-accent-subtle","#DCE1E3","#252D32","Selected rows, pressed quiet buttons."),
 ("color-on-accent","#FFFFFF","#0E1214","Text on accent."),
 ("color-focus-ring","#0077A0","#4CC3E0","Focus outline (registration cyan), ≥ 3:1 on every surface."),
 ("color-mark","#D62718","#FF6A5C","Proof red: annotation lines, the signature layer, fail marks. Graphics and text ≥ 24px."),
 ("color-mark-text","#B81F12","#FF8A7E","Proof red for small annotation text (≥ 4.5:1)."),
 ("color-register","#0093B8","#4CC3E0","Registration cyan: crop and registration marks, graphics only."),
 ("color-success","#1E7A4C","#4CC38A","Passed checks."),
 ("color-warning","#9A5B00","#F0B44C","Warnings."),
 ("color-danger","#B81F12","#FF8A7E","Errors. Same family as the proof red: a correction is a problem."),
 ("color-info","#0A6A9E","#6FB6E8","Neutral information."),
]
SPACE = [("space-1","4px"),("space-2","8px"),("space-3","12px"),("space-4","16px"),("space-5","24px"),("space-6","32px"),
         ("space-7","48px"),("space-8","64px"),("space-9","96px"),("space-10","128px")]
RADIUS = [("radius-sm","2px","Buttons, inputs, chips: almost square, like trimmed paper."),
          ("radius-md","4px","Sheets and cards."),("radius-lg","8px","Media and modals."),("radius-full","999px","Switch track and dots only.")]
SHADOW = [("shadow-sheet","0 1px 2px rgb(21 25 28 / 0.08), 0 12px 32px rgb(21 25 28 / 0.08)","none","A sheet lying on the proof table."),
          ("shadow-overlay","0 8px 24px rgb(21 25 28 / 0.16)","0 8px 24px rgb(0 0 0 / 0.5)","Menus, toasts."),
          ("shadow-modal","0 24px 64px rgb(21 25 28 / 0.24)","0 24px 64px rgb(0 0 0 / 0.6)","Modals.")]

# Exhibit colors: ONLY to show the discarded directions (B, C) and A's original board in the "Direções" section.
EXHIBIT = {"exhibit-b-ultramarine":"#1B30C8","exhibit-b-yellow":"#FFC81A","exhibit-b-green":"#0A7F55","exhibit-b-black":"#000000",
           "exhibit-c-stone":"#F3F4F1","exhibit-c-forest":"#133C30","exhibit-c-lilac":"#C7BFF0","exhibit-c-ink":"#0E1A16"}
