import { defineMermaidSetup } from '@slidev/types'
export default defineMermaidSetup(() => ({
  theme: 'base',
  look: 'classic',
  themeCSS: `* { filter: none !important; }`,

  themeVariables: {
    fontFamily: 'Manrope, Arial, sans-serif', fontSize: '16px',
    background: '#FFFFFF', mainBkg: '#F2F2F2', nodeBorder: '#24272A', dropShadow: 'none',
    primaryColor: '#F2F2F2', primaryTextColor: '#24272A', primaryBorderColor: '#24272A',
    lineColor: '#FA5D20', secondaryColor: '#FFFFFF', tertiaryColor: '#F2F2F2',
    clusterBkg: '#FFFFFF', clusterBorder: '#A7A9AB', edgeLabelBackground: '#FFFFFF',
    actorBkg: '#F2F2F2', actorBorder: '#24272A', actorTextColor: '#24272A',
    actorLineColor: '#A7A9AB', signalColor: '#FA5D20', signalTextColor: '#24272A',
    noteBkgColor: '#F2F2F2', noteBorderColor: '#FA5D20', noteTextColor: '#24272A',
    labelBoxBkgColor: '#F2F2F2', labelBoxBorderColor: '#A7A9AB', labelTextColor: '#24272A'
  },
  flowchart: { curve: 'linear', nodeSpacing: 28, rankSpacing: 30, padding: 8, htmlLabels: false },
  sequence: { diagramMarginX: 10, diagramMarginY: 8, actorMargin: 25, width: 120, height: 32, messageMargin: 22, mirrorActors: false }
}))
