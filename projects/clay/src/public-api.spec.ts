import * as clay from './public-api';

describe('@voidbrain/clay entry point', () => {
  it('exports the page spec and board formats, the renderer, the board, boardToSpec and the agent prompt', () => {
    // BOARD_SURFACE (F-002-T05, deliberate): a host drawing a Clay board file on Bricks' board surface needs its version.
    expect(Object.keys(clay).sort()).toEqual([
      'BOARD_SURFACE',
      'ClayAgentPrompt',
      'ClayBoard',
      'ClaySpecRenderer',
      'PAGE_SPEC_LIMITS',
      'applyBoardFileOps',
      'boardToSpec',
      'checkRenderable',
      'parseBoardFile',
      'serializeBoardFile',
      'validateBoardFile',
      'validatePageSpec',
    ]);
  });
});
