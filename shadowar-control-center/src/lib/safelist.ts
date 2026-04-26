// Tailwind JIT safelist — keep dynamic color classes generated.
// This file is never imported at runtime; Tailwind only scans it for class strings.
export const _safelist = `
text-primary text-secondary text-destructive text-warning text-muted-foreground
bg-primary bg-secondary bg-destructive bg-warning
bg-primary/5 bg-primary/10 bg-primary/20 bg-primary/30
bg-secondary/5 bg-secondary/10 bg-secondary/20 bg-secondary/30
bg-destructive/5 bg-destructive/10 bg-destructive/15 bg-destructive/20 bg-destructive/30
bg-warning/10 bg-warning/20
border-primary/10 border-primary/20 border-primary/30 border-primary/40 border-primary/50 border-primary/60
border-secondary/20 border-secondary/30 border-secondary/40 border-secondary/50
border-destructive/20 border-destructive/30 border-destructive/40 border-destructive/50 border-destructive/60
border-warning/20 border-warning/30 border-warning/40
shadow-glow-primary shadow-glow-secondary shadow-glow-danger
hover:border-primary/50 hover:border-secondary/50 hover:border-destructive/50
hover:bg-primary/10 hover:bg-secondary/10 hover:bg-destructive/10
hover:shadow-glow-primary hover:shadow-glow-secondary
data-[state=checked]:bg-primary
`;
