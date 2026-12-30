// Did someone ask for the room to become its 3D model, and how? Only a clear request counts: it takes away the view of a real room,
// so "make something light" or "don't burn the rice" must never set it off. Returns 'flame', 'light', 'blocks' or null.
const ROOM = '(?:it|this|that|everything|all of it|(?:the|my|this|our)(?: whole| entire| actual| real)? (?:room|kitchen|house|place|home|thing|scene))', HOW = '(?:3 ?-?d|three.?d(?:imensional)?|(?:a |the )?model|flames?|fire|light|blocks?|bricks?|cubes?)';
const CLEAR = [
  new RegExp(`^(?:in |go |into )?(?:3 ?-?d|three.?d)(?: please| now)?[.! ]*$`, 'i'),
  new RegExp(`\\b(?:turn|change|make|switch|transform|convert|build|show(?: me)?|do|see|put)\\s+${ROOM}\\b.{0,24}?\\b${HOW}\\b`, 'i'),
  new RegExp(`\\b(?:set|light)\\s+${ROOM}\\s+on\\s+fire\\b`, 'i'),
  new RegExp(`\\bburn\\s+(?:it|this|(?:the|my)(?: whole)? (?:room|kitchen|house|place))(?:\\s+(?:down|up|away))?[.! ]*$`, 'i'),
];
export function wantsModel(t) {
  if (/\b(?:don.?t|do not|never|not|stop|without|did|didn.?t|will|would it|how|why|what)\b/i.test(t) || !CLEAR.some(r => r.test(t))) return null;
  return /block|brick|cube/i.test(t) ? 'blocks' : /\blight\b(?!.*\bfire\b)|wave|normal|gentl/i.test(t) ? 'light' : 'flame';
}
